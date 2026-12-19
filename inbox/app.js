(function(){
  var URL_="https://lbtlnibbnvuaekizlnoy.supabase.co", KEY="sb_publishable_2LrkxKj6AN0AD4joC3xL3g_a1OdpdYs";
  var EMAIL="principal@maali-turabah.school", SLUG="maali-turabah";
  var sb=supabase.createClient(URL_,KEY,{auth:{persistSession:true,storageKey:"maali-inbox"}});
  var $=function(id){return document.getElementById(id)};
  var KIND={idea:"فكرة",note:"ملاحظة",initiative:"مبادرة",complaint:"شكوى",suggestion:"اقتراح"};
  var STATUS={pending:"جديدة",in_progress:"قيد الدراسة",resolved:"مُنجزة"};
  var rows=[], filter="all", schoolId=null;

  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function fmt(d){try{return new Date(d).toLocaleString("ar-SA-u-ca-gregory",{dateStyle:"medium",timeStyle:"short"})}catch(e){return d}}

  function show(logged){$("login").hidden=logged;$("box").hidden=!logged;$("logout").hidden=!logged;if(logged)load()}

  async function load(){
    $("box-err").textContent="";
    if(!schoolId){var s=await sb.from("schools").select("id").eq("slug",SLUG).single();if(s.error){$("box-err").textContent="تعذّر التحميل.";return}schoolId=s.data.id}
    var r=await sb.from("public_messages").select("id,ref_no,kind,topic,details,sender_type,status,staff_note,created_at")
      .eq("school_id",schoolId).eq("source","voice").order("created_at",{ascending:false});
    if(r.error){$("box-err").textContent="تعذّر تحميل المشاركات، حاولي مرة أخرى.";return}
    rows=r.data||[];render();
  }

  function render(){
    var list=rows.filter(function(x){return filter==="all"||x.status===filter});
    var pend=rows.filter(function(x){return x.status==="pending"}).length;
    $("count").textContent="("+rows.length+(pend?"، منها "+pend+" جديدة":"")+")";
    if(!list.length){$("list").innerHTML='<p class="empty">لا توجد مشاركات هنا.</p>';return}
    $("list").innerHTML=list.map(function(x){
      return '<article class="card st-'+x.status+'" data-id="'+x.id+'">'+
        '<div class="meta"><span class="tag">'+esc(KIND[x.kind]||x.kind)+'</span>'+
        '<span>رقم المتابعة: <b dir="ltr">'+esc(x.ref_no)+'</b></span>'+
        '<span>'+esc(fmt(x.created_at))+'</span>'+
        (x.sender_type?'<span>المرسل: '+esc(x.sender_type)+'</span>':'')+'</div>'+
        '<h2>'+esc(x.topic)+'</h2>'+
        (x.details?'<p class="details">'+esc(x.details)+'</p>':'')+
        '<div class="act"><label>الحالة <select class="st">'+Object.keys(STATUS).map(function(k){return '<option value="'+k+'"'+(k===x.status?' selected':'')+'>'+STATUS[k]+'</option>'}).join("")+'</select></label>'+
        '<input class="note" placeholder="ملاحظة داخلية (اختياري)" value="'+esc(x.staff_note)+'" maxlength="500">'+
        '<button class="btn small save">حفظ</button><span class="ok" aria-live="polite"></span></div>'+
      '</article>'}).join("");
  }

  $("list").addEventListener("click",async function(e){
    if(!e.target.classList.contains("save"))return;
    var card=e.target.closest(".card"), id=card.dataset.id, ok=card.querySelector(".ok");
    e.target.disabled=true; ok.textContent="";
    var st=card.querySelector(".st").value, note=card.querySelector(".note").value.trim()||null;
    var u=await sb.from("public_messages").update({status:st,staff_note:note,updated_at:new Date().toISOString()}).eq("id",id).select("id");
    e.target.disabled=false;
    if(u.error||!u.data||!u.data.length){ok.textContent="لم يُحفظ";return}
    rows.forEach(function(x){if(x.id===id){x.status=st;x.staff_note=note}});
    ok.textContent="حُفظ"; setTimeout(render,700);
  });

  document.querySelector(".filters").addEventListener("click",function(e){
    var f=e.target.dataset&&e.target.dataset.f; if(!f)return; filter=f;
    this.querySelectorAll("button").forEach(function(b){b.classList.toggle("on",b.dataset.f===f)}); render();
  });
  $("refresh").onclick=load;

  $("login-form").addEventListener("submit",async function(e){
    e.preventDefault(); $("login-err").textContent="";
    var r=await sb.auth.signInWithPassword({email:EMAIL,password:$("pw").value});
    if(r.error){$("login-err").textContent="كلمة المرور غير صحيحة.";return}
    $("pw").value=""; show(true);
  });
  $("logout").onclick=async function(){await sb.auth.signOut();rows=[];show(false)};

  sb.auth.getSession().then(function(r){show(!!(r.data&&r.data.session))});
})();
