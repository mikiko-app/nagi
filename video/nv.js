/* Nagi手帳 動画：一覧・紹介ページのカード（data-nvid）を押すと、その場で再生の窓を開く。
   カードの中身はページに書いてある（検索エンジンが読める）。この JS は窓だけを受け持つ。窓が開けないときはリンクどおり動画のページへ */
(function(){
  var S = document.currentScript, BASE = S.src.replace(/[^\/]*$/, ""), ROOT = BASE + "../";
  var L = document.documentElement.lang || "ja";
  var UU = {
    ja:{prev:"前へ",next:"次へ",close:"閉じる",again:"もう一度見る",nextv:"次の動画へ",end:"ここまでです",how:"使い方",page:"この動画のページ",plan:{free:"無料プラン",premium:"Premium",business:"for Business"}},
    en:{prev:"Previous",next:"Next",close:"Close",again:"Watch again",nextv:"Next video",end:"That's all for now",how:"How to use",page:"Page for this video",plan:{free:"Free plan",premium:"Premium",business:"for Business"}},
    "zh-Hans":{prev:"上一个",next:"下一个",close:"关闭",again:"再看一次",nextv:"下一个视频",end:"目前就这些",how:"使用方法",page:"本视频的页面",plan:{free:"免费方案",premium:"Premium",business:"for Business"}},
    "zh-Hant":{prev:"上一部",next:"下一部",close:"關閉",again:"再看一次",nextv:"下一部影片",end:"目前就這些",how:"使用方法",page:"本影片的頁面",plan:{free:"免費方案",premium:"Premium",business:"for Business"}},
    ko:{prev:"이전",next:"다음",close:"닫기",again:"다시 보기",nextv:"다음 동영상",end:"여기까지입니다",how:"사용 방법",page:"이 동영상의 페이지",plan:{free:"무료 플랜",premium:"Premium",business:"for Business"}}
  }, U = UU[L] || UU.ja; if (!UU[L]) L = "ja";
  var ST = {
    ja:{as:"ja",gp:"ja",ms:"ja",ap:"https://apps.apple.com/jp/app/id6821204103",hl:"",a1:"App Storeでダウンロード",a2:"Google Play で手に入れよう",a3:"Microsoft Store からダウンロード"},
    en:{as:"en-us",gp:"en",ms:"en-us",hl:"en",a1:"Download on the App Store",a2:"Get it on Google Play",a3:"Download from the Microsoft Store"},
    "zh-Hans":{as:"zh-cn",gp:"zh-cn",ms:"zh-cn",hl:"zh-CN",a1:"在 App Store 下载",a2:"去 Google Play 下载",a3:"从 Microsoft Store 下载"},
    "zh-Hant":{as:"zh-hk",gp:"zh-tw",ms:"zh-tw",hl:"zh-TW",a1:"在 App Store 下載",a2:"在 Google Play 立即下載",a3:"從 Microsoft Store 下載"},
    ko:{as:"ko-kr",gp:"ko",ms:"ko",hl:"ko",a1:"App Store에서 다운로드",a2:"Google Play에서 다운로드",a3:"Microsoft Store에서 다운로드"}
  }[L];
  var esc = function(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
  var IG = "https://www.instagram.com/nagitecho/";
  var DIR = {ja:"","en":"en/","zh-Hans":"zh-hans/","zh-Hant":"zh-hant/",ko:"ko/"}[L];
  var LIST = [], cur = 0, ov, vd;
  var T = function(v){ var t = (v.t && v.t[L]) || v.en, k = v.kind && v.kind[L]; return k ? k + "\u3000" + t : t; };
  var F = function(v, k){ return BASE + "v-" + v.id + "-" + L + "." + k + "?v=" + ((v.h || {})[L] || ""); };
  function stores(){
    var I = ROOT + "img/", t = ST;
    return '<div class="nvst"><a href="' + (t.ap || "https://apps.apple.com/app/id6821204103") + '" target="_blank" rel="noopener"><img class="as" src="' + I + 'badge-appstore-' + t.as + '.svg" alt="' + esc(t.a1) + '"></a>'
      + '<a href="https://play.google.com/store/apps/details?id=jp.nagitecho.app' + (t.hl ? "&hl=" + t.hl : "") + '" target="_blank" rel="noopener"><img class="gp" src="' + I + 'badge-googleplay-' + t.gp + '.png" alt="' + esc(t.a2) + '"></a>'
      + '<a href="https://apps.microsoft.com/detail/9P3WK16X62NR' + (t.hl ? "?hl=" + t.hl : "") + '" target="_blank" rel="noopener"><img class="ms" src="' + I + 'badge-ms-' + t.ms + '.svg" alt="' + esc(t.a3) + '"></a></div>';
  }
  function q(s){ return ov.querySelector(s); }
  function build(){
    ov = document.createElement("div"); ov.className = "nvo"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="nvbox"><button type="button" class="nvx" aria-label="' + esc(U.close) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'
      + '<div class="nvw"><video playsinline controls preload="none"></video><div class="nvend"><div class="nvet"></div><button type="button" class="nxv">' + esc(U.nextv) + '</button><button type="button" class="ag">' + esc(U.again) + '</button></div></div>'
      + '<div class="nvs"><div class="nvsc"><div class="nve" translate="no"></div><h3></h3><div class="nvm"></div>' + stores()
      + '<a class="nvig" href="' + IG + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>@nagitecho</a>'
      + '<div class="nvhow"></div><a class="nvpage" href="#"></a></div>'
      + '<div class="nvnav"><button type="button" class="nvnb pv"><small>' + esc(U.prev) + '</small><span></span></button><button type="button" class="nvnb nx"><small>' + esc(U.next) + '</small><span></span></button></div></div></div>';
    document.body.appendChild(ov); vd = q("video");
    q(".nvx").onclick = close;
    ov.addEventListener("click", function(e){ if (e.target === ov) close(); });
    q(".pv").onclick = function(){ if (cur > 0) show(cur - 1); };
    q(".nx").onclick = function(){ if (cur < LIST.length - 1) show(cur + 1); };
    q(".nxv").onclick = function(){ show(cur + 1); };
    q(".ag").onclick = function(){ q(".nvend").classList.remove("on"); vd.currentTime = 0; vd.play(); };
    vd.addEventListener("ended", function(){ var n = LIST[cur + 1]; q(".nvet").textContent = n ? T(n) : U.end; q(".nxv").style.display = n ? "" : "none"; q(".nvend").classList.add("on"); });
    document.addEventListener("keydown", function(e){ if (!ov.classList.contains("on")) return; if (e.key === "Escape") close(); if (e.key === "ArrowRight") q(".nx").click(); if (e.key === "ArrowLeft") q(".pv").click(); });
  }
  function show(i){
    var v = LIST[i]; cur = i; q(".nvend").classList.remove("on");
    q(".nvs .nve").textContent = v.en; q(".nvs h3").textContent = T(v);
    q(".nvs .nvm").innerHTML = (v.plan && U.plan[v.plan] ? '<span class="nvb" translate="no">' + esc(U.plan[v.plan]) + '</span>' : "") + ((v.lens&&v.lens[L])||v.len ? '<span>' + esc((v.lens&&v.lens[L])||v.len) + '</span>' : "") + '<span>' + esc(String(v.date).replace(/-/g, ".")) + '</span>';
    var hl = (v.help && v.help[L]) || [];
    q(".nvhow").innerHTML = hl.length ? '<b>' + esc(U.how) + '</b><ul>' + hl.map(function(x){ return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "";
    var pg = q(".nvpage"); pg.href = ROOT + DIR + "videos/" + v.id + "/"; pg.textContent = U.page + " →";
    q(".nvsc").scrollTop = 0;
    vd.poster = F(v, "jpg"); vd.src = F(v, "mp4"); var p = vd.play(); if (p && p.catch) p.catch(function(){});
    var a = LIST[i - 1], b = LIST[i + 1];
    q(".pv").disabled = !a; q(".pv span").textContent = a ? T(a) : "";
    q(".nx").disabled = !b; q(".nx span").textContent = b ? T(b) : "";
  }
  function open(id){ var i = -1; LIST.forEach(function(v, k){ if (v.id === id) i = k; }); if (i < 0) return false; if (!ov) build(); ov.classList.add("on"); document.documentElement.style.overflow = "hidden"; show(i); q(".nvx").focus(); return true; }
  function close(){ vd.pause(); vd.removeAttribute("src"); vd.load(); ov.classList.remove("on"); document.documentElement.style.overflow = ""; }
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("[data-nvid]"); if (!a || !LIST.length) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (open(a.getAttribute("data-nvid"))) e.preventDefault();
  });
  fetch(BASE + "list.json", { cache: "no-cache" }).then(function(r){ return r.json(); }).then(function(j){
    LIST = ((j && j.videos) || []).filter(function(v){ return (v.langs || []).indexOf(L) >= 0; });
  }).catch(function(){});
})();
