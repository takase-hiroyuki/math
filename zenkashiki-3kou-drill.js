(function(){
  "use strict";

  var DATA_FILE = "zenkashiki-3kou-drill.json";
  var BANK = [];
  var MODES = {
    warmup:   { label:"ウォーミングアップ", short:"基礎", count:10 },
    standard: { label:"実力テスト", short:"基礎〜標準", count:16 },
    challenge:{ label:"全問チャレンジ", short:"応用あり", count:20 }
  };
  var LEVEL_LABEL = {1:"基礎", 2:"標準", 3:"応用"};
  var LETTERS = ["A","B","C","D"];

  var state = {
    mode:"warmup",
    questions:[],   /* {bank, choices(shuffled), answerIdx} */
    index:0,
    score:0,
    correct:0,
    answered:false,
    records:[]      /* {bank, picked, correct, pickedIdx, correctIdx, ok} */
  };

  var $ = function(id){ return document.getElementById(id); };
  var screens = { start:$("screen-start"), quiz:$("screen-quiz"), result:$("screen-result") };

  function syncUrlHash(hashStr, pushHistory){
    if(!hashStr){
      if(window.location.hash && window.history && window.history.replaceState){
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      return;
    }
    var target = hashStr.charAt(0) === "#" ? hashStr : "#" + hashStr;
    if(window.location.hash.toLowerCase() !== target.toLowerCase()){
      if(pushHistory && window.history && window.history.pushState){
        window.history.pushState(null, "", target);
      } else if(window.history && window.history.replaceState){
        window.history.replaceState(null, "", target);
      } else {
        window.location.hash = target;
      }
    }
  }

  function show(name){
    screens.start.classList.toggle("hidden", name!=="start");
    screens.quiz.classList.toggle("hidden", name!=="quiz");
    screens.result.classList.toggle("hidden", name!=="result");
    if(name === "start") syncUrlHash("", false);
    window.scrollTo(0,0);
  }

  function shuffle(arr){
    var a = arr.slice();
    for(var i=a.length-1;i>0;i--){
      var j = Math.floor(Math.random()*(i+1));
      var t=a[i]; a[i]=a[j]; a[j]=t;
    }
    return a;
  }

  function pickQuestions(mode){
    var pool;
    if(mode==="warmup"){
      pool = BANK.filter(function(q){ return q.level===1; });
      return shuffle(pool).slice(0, MODES.warmup.count);
    }
    if(mode==="standard"){
      pool = BANK.filter(function(q){ return q.level<=2; });
      return shuffle(pool).slice(0, MODES.standard.count);
    }
    return shuffle(BANK.slice());
  }

  function prepareQuestions(list){
    return list.map(function(q){
      var order = shuffle(q.choices.map(function(_,i){ return i; }));
      return {
        bank:q,
        choices: order.map(function(i){ return q.choices[i]; }),
        answerIdx: order.indexOf(q.answer)
      };
    });
  }

  /* ---------- KaTeX rendering (with HTML fallback) ---------- */
  function readTexGroup(s, i){
    var depth = 0, j = i;
    while(j < s.length){
      if(s[j] === "{") depth++;
      else if(s[j] === "}"){
        depth--;
        if(depth === 0) return [s.slice(i + 1, j), j + 1];
      }
      j++;
    }
    return [s.slice(i + 1), s.length];
  }

  function texFallback(tex){
    var out = "", i = 0;
    while(i < tex.length){
      var c = tex[i];
      if(c === "\\"){
        var rest = tex.slice(i);
        var m = /^\\(frac|sqrt|alpha|beta|pm|mp|sum|ge|neq|iff|implies|cdot|to|dots|quad|left|right)/.exec(rest);
        if(m){
          var cmd = m[1];
          i += m[0].length;
          if(cmd === "frac"){
            while(tex[i] === " ") i++;
            var g1 = readTexGroup(tex, i); i = g1[1];
            while(tex[i] === " ") i++;
            var g2 = readTexGroup(tex, i); i = g2[1];
            out += '<span class="frac"><span class="fnum">' + texFallback(g1[0]) + '</span><span class="fden">' + texFallback(g2[0]) + '</span></span>';
          } else if(cmd === "sqrt"){
            while(tex[i] === " ") i++;
            var gs = readTexGroup(tex, i); i = gs[1];
            out += "√(" + texFallback(gs[0]) + ")";
          } else if(cmd === "alpha") out += "α";
          else if(cmd === "beta") out += "β";
          else if(cmd === "pm") out += "±";
          else if(cmd === "mp") out += "∓";
          else if(cmd === "sum") out += "Σ";
          else if(cmd === "ge") out += "≧";
          else if(cmd === "neq") out += "≠";
          else if(cmd === "iff") out += "⇔";
          else if(cmd === "implies") out += "⇒";
          else if(cmd === "cdot") out += "·";
          else if(cmd === "to") out += "→";
          else if(cmd === "dots") out += "…";
          else if(cmd === "quad") out += " ";
          continue;
        }
        if(tex[i + 1] === "{" || tex[i + 1] === "}"){
          out += tex[i + 1];
          i += 2;
          continue;
        }
        i++;
        continue;
      }
      if(c === "_" || c === "^"){
        var tag = (c === "_") ? "sub" : "sup";
        i++;
        if(tex[i] === "{"){
          var g = readTexGroup(tex, i);
          i = g[1];
          out += "<" + tag + ">" + texFallback(g[0]) + "</" + tag + ">";
        } else if(i < tex.length){
          out += "<" + tag + ">" + tex[i] + "</" + tag + ">";
          i++;
        }
        continue;
      }
      if(c === "{" || c === "}"){ i++; continue; }
      out += c;
      i++;
    }
    return out;
  }

  function mathSpan(tex){
    var span = document.createElement("span");
    span.className = "kx";
    if(window.katex){
      try{
        span.innerHTML = window.katex.renderToString(tex, { throwOnError: false });
        return span;
      }catch(e){ /* fall through to HTML fallback */ }
    }
    span.innerHTML = texFallback(tex);
    return span;
  }

  function renderMathIn(root){
    if(!root || !root.querySelectorAll) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while((n = walker.nextNode())){
      if(n.nodeValue && n.nodeValue.indexOf("\\(") >= 0) nodes.push(n);
    }
    nodes.forEach(function(node){
      var text = node.nodeValue;
      var frag = document.createDocumentFragment();
      var idx = 0, found = false;
      while(true){
        var s = text.indexOf("\\(", idx);
        if(s < 0) break;
        var e = text.indexOf("\\)", s + 2);
        if(e < 0) break;
        found = true;
        if(s > idx) frag.appendChild(document.createTextNode(text.slice(idx, s)));
        frag.appendChild(mathSpan(text.slice(s + 2, e)));
        idx = e + 2;
      }
      if(!found) return;
      if(idx < text.length) frag.appendChild(document.createTextNode(text.slice(idx)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  /* ---------- Mode select ---------- */
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll(".mode-btn"));
  function selectMode(mode){
    if(!MODES[mode]) return;
    state.mode = mode;
    modeBtns.forEach(function(b){
      b.setAttribute("aria-pressed", b.getAttribute("data-mode")===mode ? "true" : "false");
    });
  }
  modeBtns.forEach(function(btn){
    btn.addEventListener("click", function(){
      selectMode(btn.getAttribute("data-mode"));
    });
  });

  /* ---------- Quiz flow ---------- */
  function startQuiz(targetQuestionId){
    if(!BANK.length) return;
    var list;
    if(targetQuestionId){
      var target = BANK.find(function(q){ return q.id.toLowerCase() === targetQuestionId.toLowerCase(); });
      if(target){
        var rest = shuffle(BANK.filter(function(q){ return q.id !== target.id; }));
        list = [target].concat(rest);
        selectMode("challenge");
      } else {
        list = pickQuestions(state.mode);
      }
    } else {
      list = pickQuestions(state.mode);
    }

    state.questions = prepareQuestions(list);
    state.index = 0;
    state.score = 0;
    state.correct = 0;
    state.records = [];
    $("qTotal").textContent = state.questions.length;
    show("quiz");
    renderQuestion();
  }

  function renderQuestion(){
    var item = state.questions[state.index];
    var q = item.bank;
    state.answered = false;

    if(q.id) syncUrlHash(q.id, false);

    $("qNow").textContent = state.index + 1;
    $("scoreNow").textContent = state.score;
    $("progressBar").style.width = ((state.index) / state.questions.length * 100) + "%";
    $("qType").textContent = q.type;
    $("qLevel").textContent = LEVEL_LABEL[q.level];
    if($("qIdBadge") && q.id) $("qIdBadge").textContent = "#" + q.id;
    $("qText").innerHTML = q.q;
    renderMathIn($("qText"));

    var hintBox = $("hintBox");
    hintBox.innerHTML = q.hint;
    renderMathIn(hintBox);
    hintBox.classList.remove("open");
    $("hintBtn").textContent = "ヒントを見る";

    var box = $("choices");
    box.innerHTML = "";
    item.choices.forEach(function(choiceHtml, i){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice";
      btn.innerHTML = '<span class="letter">'+LETTERS[i]+'</span><span class="choice-body">'+choiceHtml+'</span><span class="mark" aria-hidden="true"></span>';
      btn.addEventListener("click", function(){ answer(i); });
      box.appendChild(btn);
    });
    renderMathIn(box);

    $("feedback").className = "feedback";
    $("nextBtn").classList.remove("open");
  }

  function answer(picked){
    if(state.answered) return;
    state.answered = true;
    var item = state.questions[state.index];
    var ok = picked === item.answerIdx;
    if(ok){ state.score += 5; state.correct += 1; }
    state.records.push({ bank:item.bank, picked:item.choices[picked], correct:item.choices[item.answerIdx], pickedIdx:picked, correctIdx:item.answerIdx, ok:ok });

    var btns = $("choices").children;
    for(var i=0;i<btns.length;i++){
      btns[i].disabled = true;
      if(i === item.answerIdx){
        btns[i].classList.add("is-correct");
        btns[i].querySelector(".mark").textContent = "○";
      } else if(i === picked){
        btns[i].classList.add("is-wrong");
        btns[i].querySelector(".mark").textContent = "×";
      } else {
        btns[i].classList.add("is-dim");
      }
    }

    $("scoreNow").textContent = state.score;
    $("progressBar").style.width = ((state.index+1) / state.questions.length * 100) + "%";

    var fb = $("feedback");
    fb.className = "feedback open " + (ok ? "ok" : "ng");
    $("feedbackTitle").textContent = ok ? "○ 正解！ +5点" : "× 不正解… 正解は " + LETTERS[item.answerIdx] + " でした";
    $("feedbackExp").innerHTML = item.bank.exp;
    renderMathIn($("feedbackExp"));

    var next = $("nextBtn");
    next.textContent = (state.index === state.questions.length - 1) ? "結果を見る →" : "次の問題へ →";
    next.classList.add("open");
    next.focus();
  }

  function nextQuestion(){
    if(state.index < state.questions.length - 1){
      state.index += 1;
      renderQuestion();
    } else {
      renderResult();
    }
  }

  /* ---------- Result ---------- */
  function commentFor(rate){
    if(rate === 100) return "満点！ 異なる2実数解・重解のどちらのパターンも完璧に処理できています。入試レベルの漸化式にも自信を持って挑めます。";
    if(rate >= 80) return "よくできました！ あと一歩です。間違えた問題の解説で、2式の引き算や重解の指数処理をもう一度確認すれば満点が見えてきます。";
    if(rate >= 60) return "基本の手順はつかめています。2解のときは「2本の等比数列を作って引き算」、重解のときは「αⁿ⁻¹ の処理」を意識しましょう。";
    if(rate >= 40) return "まずは特性方程式 x² + px + q = 0 を正しく立てて、2実数解か重解かを見分ける練習から固めていきましょう。";
    return "ウォーミングアップで特性方程式の立式・変形パターンを繰り返し、1問ごとの解説と検算を紙に書いて追ってみましょう。";
  }

  function renderResult(){
    var total = state.questions.length;
    var max = total * 5;
    var rate = Math.round(state.correct / total * 100);

    $("finalScore").textContent = state.score;
    $("finalMax").textContent = max;
    $("finalCorrect").textContent = state.correct;
    $("finalTotal").textContent = total;
    $("finalRate").textContent = rate;
    $("statCorrect").textContent = state.correct + "問";
    $("statRate").textContent = rate + "%";
    $("statMode").textContent = MODES[state.mode].short;
    $("scoreComment").textContent = commentFor(rate);

    /* Weak types */
    var weak = {};
    state.records.forEach(function(r){
      if(!r.ok){ weak[r.bank.type] = (weak[r.bank.type]||0) + 1; }
    });
    var weakNames = Object.keys(weak);
    var weakBox = $("weakBox");
    if(weakNames.length){
      weakBox.innerHTML = "<b>復習ポイント：</b> " + weakNames.map(function(n){ return "「"+n+"」"; }).join("、") +
        " でつまずきました。見直しリストの解説を開いて確認してから、同じモードでもう一度解くと定着します。";
      weakBox.classList.add("open");
    } else {
      weakBox.classList.remove("open");
      weakBox.innerHTML = "";
    }

    /* Review list */
    var list = $("reviewList");
    list.innerHTML = "";
    state.records.forEach(function(r, idx){
      var div = document.createElement("div");
      div.className = "review-item " + (r.ok ? "ok" : "ng");
      div.innerHTML =
        '<span class="r-mark" aria-hidden="true">'+(r.ok ? "○" : "×")+'</span>' +
        '<div class="r-main">' +
          '<div class="r-q">第'+(idx+1)+'問（#'+r.bank.id+'）： ' + r.bank.q + '</div>' +
          '<div class="r-a">あなたの答え： <b>' + r.picked + '</b>' +
          (r.ok ? '' : '<br>正解： <b>' + r.correct + '</b>') +
          '</div>' +
          '<details><summary>解説を見る</summary><div class="r-exp">' + r.bank.exp + '</div></details>' +
        '</div>' +
        '<span class="r-type">' + r.bank.type + '</span>';
      list.appendChild(div);
      renderMathIn(div);
    });

    show("result");
  }

  /* ---------- URL Hash Routing ---------- */
  function applyHashFromUrl(){
    var raw = decodeURIComponent(window.location.hash.replace(/^#/, "")).trim().toLowerCase();
    if(!raw || !BANK.length) return false;

    // 1. モード指定（#warmup, #standard, #challenge）
    if(MODES[raw]){
      selectMode(raw);
      startQuiz();
      return true;
    }

    // 2. 問題ID指定（#s3k1 〜 #s3k20）
    var byId = BANK.find(function(q){ return q.id.toLowerCase() === raw; });
    if(byId){
      startQuiz(byId.id);
      return true;
    }

    // 3. 通し番号指定（#q1 〜 #q20）
    var mq = raw.match(/^q(\d+)$/);
    if(mq){
      var idx = Number(mq[1]) - 1;
      if(BANK[idx]){
        startQuiz(BANK[idx].id);
        return true;
      }
    }
    return false;
  }

  /* ---------- Wire up ---------- */
  $("hintBtn").addEventListener("click", function(){
    var box = $("hintBox");
    var open = box.classList.toggle("open");
    $("hintBtn").textContent = open ? "ヒントを閉じる" : "ヒントを見る";
  });
  $("startBtn").addEventListener("click", function(){ startQuiz(); });
  $("nextBtn").addEventListener("click", nextQuestion);
  $("quitBtn").addEventListener("click", function(){ show("start"); });
  $("retryBtn").addEventListener("click", function(){ startQuiz(); });
  $("backBtn").addEventListener("click", function(){ show("start"); });

  if($("copyLinkBtn")){
    $("copyLinkBtn").addEventListener("click", function(){
      var btn = $("copyLinkBtn");
      var q = state.questions[state.index] && state.questions[state.index].bank;
      if(q && q.id) syncUrlHash(q.id, false);
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(window.location.href).then(function(){
          btn.textContent = "コピー完了 ✓";
          setTimeout(function(){ btn.textContent = "URLコピー"; }, 2000);
        });
      }
    });
  }

  window.addEventListener("hashchange", function(){
    applyHashFromUrl();
  });

  /* ---------- Init ---------- */
  async function initApp(){
    renderMathIn(screens.start);
    try{
      var res = await fetch(DATA_FILE);
      if(!res.ok) throw new Error(DATA_FILE + " の読み込みに失敗しました (" + res.status + ")");
      var data = await res.json();
      BANK = data.questions || [];
      if(data.modes) MODES = data.modes;
      applyHashFromUrl();
    }catch(err){
      $("startBtn").disabled = true;
      $("startBtn").textContent = "JSON読み込みエラー（HTTPサーバー経由で開いてください）";
      console.error(err);
    }
  }

  initApp();
})();