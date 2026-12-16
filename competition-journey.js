/* Self-contained workflow prototype. Fictional fixtures only, no account, storage, network or payment. */
(() => {
    "use strict";
    const CONFIG = window.COMPETITION_PREVIEW_CONFIG || {mode:"preview",dates:[]};
    const $ = id=>document.getElementById(id);
    const qs = (sel,scope=document)=>scope.querySelector(sel);
    const qsa = (sel,scope=document)=>[...scope.querySelectorAll(sel)];
    const make=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node};
    const roles=["dj","host"];
    const state={
        dj:{dates:new Set(),part:0,complete:false},
        host:{dates:new Set(),part:0,complete:false}
    };
    const records=CONFIG.dates.filter(d=>d.status==="proposed").sort((a,b)=>a.date.localeCompare(b.date));
    const datesById=new Map(records.map(d=>[d.id,d]));
    const months=[...new Set(records.map(d=>d.date.slice(0,7)))];
    const roleMonth={dj:0,host:0,public:0};
    let current=null;
    const dateOf=d=>new Date(d+"T12:00:00Z");
    const formatDate=d=>new Intl.DateTimeFormat("en-JM",{weekday:"short",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(dateOf(d));
    const formatMonth=m=>new Intl.DateTimeFormat("en-JM",{month:"long",year:"numeric",timeZone:"UTC"}).format(dateOf(m+"-01"));
    const roleName=r=>r==="dj"?"DJ":"Host";
    const formOf=r=>$(r+"-interest-form");
    const field=(r,name)=>formOf(r).elements.namedItem(name);
    const allDates=r=>records.filter(d=>state[r].dates.has(d.id));
    const locationText=d=>d.venue || "To be determined";
    const fieldLabels={
        dj:{fullName:"Full name",stageName:"DJ stage name",parish:"Parish",town:"Town / community",phone:"WhatsApp / mobile",email:"Email",software:"DJ software",otherSoftware:"Other software",softwareVersion:"Software version",operatingSystem:"Laptop operating system",equipmentNotes:"Setup notes"},
        host:{venueName:"Venue name",contactName:"Contact person",phone:"WhatsApp / mobile",email:"Email",parish:"Parish",address:"Venue address",capacity:"Maximum capacity",venueType:"Venue type",soundSystem:"Sound system / equipment",compatibility:"Software / connection compatibility",availableTimes:"Available times",notes:"Additional details"}
    };
    const samples={
        dj:{fullName:"Jordan Clarke",stageName:"DJ Horizon",parish:"Kingston",town:"Downtown Kingston",phone:"+1 (876) 555-0100",email:"djhorizon@example.com",software:"Serato DJ Pro",softwareVersion:"3.2.0",operatingSystem:"Windows",equipmentNotes:"Example USB connection required."},
        host:{venueName:"Sample Courtyard",contactName:"Alex Morgan",phone:"+1 (876) 555-0101",email:"host@example.com",parish:"St. Elizabeth",address:"Sample Street, Example Town",capacity:"300",venueType:"Hotel / resort",soundSystem:"Example two-channel DJ mixer, powered speakers, USB and line inputs.",compatibility:"USB / line connection; organizer to verify software support.",notes:"Fictional venue information for testing."}
    };
    function getRoute(hash){
        const value=hash.replace(/^#/,"")||"welcome";
        if(["welcome","calendar","rules","events"].includes(value))return {name:value,view:value,role:null};
        const match=/^(dj|host)-(intro|rules|calendar|details|complete)$/.exec(value);
        if(!match)return {name:"welcome",view:"welcome",role:null};
        const [,role,step]=match;
        return {name:value,role,view:step==="calendar"||step==="complete"?step:value};
    }
    function go(route){if(location.hash==="#"+route)showRoute();else location.hash=route}
    function progress(el){
        const active=Number(el.dataset.progress);
        const labels=["Introduction","Rules","Proposed dates","Your details"];
        const list=make("ol");list.className="journey-progress";
        labels.forEach((label,i)=>{
            const item=make("li",label,i===active?"active":i<active?"done":"");
            if(i===active)item.setAttribute("aria-current","step");
            list.append(item);
        });
        el.replaceChildren(...list.childNodes);
    }
    qsa("[data-progress]").forEach(progress);
    function showRoute(){
        let next=getRoute(location.hash);
        // Prevent bypassing date selection or manufacturing a completion state.
        if(next.role && next.name.endsWith("-details") && !state[next.role].dates.size){
            location.replace("#"+next.role+"-calendar");return;
        }
        if(next.role && next.name.endsWith("-complete") && !state[next.role].complete){
            location.replace("#"+next.role+"-intro");return;
        }
        const changed=!current||current.name!==next.name;
        current=next;
        const titles={welcome:"Choose your journey", "dj-intro":"DJ competition", "host-intro":"Host the competition", "dj-rules":"Competition rules", "host-rules":"Host rules", rules:"Competition rules", calendar:"Competition calendar", "dj-details":"DJ expression of interest", "host-details":"Host expression of interest", complete:"Interest preview complete", events:"Upcoming events"};
        document.title=(titles[next.view]||"Competition")+" | The Best DJ in Jamaica";
        qsa("[data-view]").forEach(el=>el.hidden=el.dataset.view!==next.view);
        const primaryActive=next.role?next.role+"-intro":next.name;
        qsa("#navigation a").forEach(a=>{
            const active=a.getAttribute("href")==="#"+primaryActive;
            a.classList.toggle("is-active",active);
            if(active)a.setAttribute("aria-current","page");
            else a.removeAttribute("aria-current");
        });
        if(next.view==="calendar")renderCalendar(next.role);
        if(next.role && next.name.endsWith("-details"))renderForm(next.role,false);
        if(next.view==="complete"){
            $("completion-next").textContent=next.role==="host"?
                "South Coast Media verifies your venue and matches available dates. If selected, you receive an invitation to approve the proposed hosting date and pay the hosting fee. Only after host confirmation will selected DJs be invited.":
                "South Coast Media matches your dates to venues and verifies equipment compatibility. After the host confirms and pays, selected DJs receive the confirmed date, venue and time with an invitation to register and pay.";
        }
        if(changed){
            const target=qs('[data-view="'+next.view+'"]');
            window.scrollTo({top:0,behavior:"instant"});
            if(target.querySelector("h2"))target.querySelector("h2").focus({preventScroll:true});
        }
    }
    // One shared date source, independent selections for each role.
    function renderCalendar(role){
        const key=role||"public";
        const month=months[roleMonth[key]]||new Date().toISOString().slice(0,7);
        const selected=role?state[role].dates:new Set();
        $("calendar-back").href=role?"#"+role+"-rules":"index.html#home";
        $("calendar-back").textContent=role?"← Back to rules":"← Back to homepage";
        $("calendar-progress").hidden=!role;
        $("calendar-intro").textContent=role==="dj"?"Select the proposed dates you would like to compete. Locations are not yet assigned.":role==="host"?"Select the proposed dates that your venue could accommodate. The organizer will confirm the venue and date later.":"Browse the proposed competition dates. Venue assignments are still to be determined.";
        $("calendar-sidebar-copy").textContent=role?"Choose one or more dates; this is not a reservation or registration.":"Dates are proposals, not confirmed events.";
        $("month-label").textContent=formatMonth(month);
        $("previous-month").disabled=roleMonth[key]<=0;
        $("next-month").disabled=!months.length||roleMonth[key]>=months.length-1;
        $("selected-legend").hidden=!role;
        const grid=$("calendar-grid");grid.replaceChildren();
        for(const day of ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"])grid.append(make("div",day,"calendar-weekday"));
        const [year,m]=month.split("-").map(Number);
        const first=new Date(Date.UTC(year,m-1,1)).getUTCDay();
        const daysInMonth=new Date(Date.UTC(year,m,0)).getUTCDate();
        for(let i=0;i<first;i++)grid.append(make("div","","calendar-day empty"));
        for(let i=1;i<=daysInMonth;i++){
            const iso=month+"-"+String(i).padStart(2,"0");
            const d=records.find(x=>x.date===iso);
            const el=make(d&&role?"button":"div",String(i),"calendar-day"+(d&&!role?" available":""));
            if(d&&role){
                el.type="button";el.dataset.dateId=d.id;
                const active=selected.has(d.id);
                el.classList.toggle("selected",active);
                el.setAttribute("aria-pressed",String(active));
                el.setAttribute("aria-label",formatDate(d.date)+", proposed; venue "+locationText(d));
                el.append(make("small",active?"✓":"Open"));
            }else if(d)el.setAttribute("aria-label",formatDate(d.date)+", proposed");
            grid.append(el);
        }
        const list=$("date-list"); list.replaceChildren();
        const visible=records.filter(d=>d.date.startsWith(month));
        if(!visible.length)list.append(make("p","No proposed dates this month."));
        for(const d of visible){
            const option=make(role?"button":"div",undefined,"date-option");
            const active=selected.has(d.id);
            if(role){
                option.type="button";option.dataset.dateId=d.id;
                option.setAttribute("aria-pressed",String(active));option.classList.toggle("selected",active);
                option.append(make("span",active?"✓":"","date-indicator"));
            }
            const info=make("div");info.append(make("strong",formatDate(d.date)),make("small","Venue: "+locationText(d)),make("small","Time: "+(d.time||"To be determined")));
            option.append(info);list.append(option);
        }
        $("date-count").hidden=!role;
        $("date-count").textContent=role?selected.size+" date"+(selected.size===1?"":"s")+" selected":"";
        $("calendar-continue").hidden=!role;
        $("calendar-continue").disabled=!role||!selected.size;
        $("calendar-continue").textContent=role?"Continue to "+roleName(role)+" information →":"";
        $("calendar-role-actions").hidden=!!role;
    }
    function toggleDate(role,id){
        if(!role||!datesById.has(id))return;
        const dates=state[role].dates;
        if(dates.has(id))dates.delete(id);else dates.add(id);
        state[role].complete=false;
        field(role,"understand").checked=false;
        renderCalendar(role);
    }
    document.addEventListener("click",e=>{
        const dateButton=e.target.closest("[data-date-id]");
        if(dateButton && current?.role && current.view==="calendar"){
            const id=dateButton.dataset.dateId;
            const source=dateButton.closest("#calendar-grid")?"calendar-grid":"date-list";
            toggleDate(current.role,id);
            $(source).querySelector('[data-date-id="'+id+'"]')?.focus({preventScroll:true});
        }
        const scroll=e.target.closest("[data-scroll-target]");
        if(scroll){e.preventDefault();$(scroll.dataset.scrollTarget)?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});}
    });
    $("previous-month").addEventListener("click",()=>{const k=current.role||"public";roleMonth[k]=Math.max(0,roleMonth[k]-1);renderCalendar(current.role)});
    $("next-month").addEventListener("click",()=>{const k=current.role||"public";roleMonth[k]=Math.min(months.length-1,roleMonth[k]+1);renderCalendar(current.role)});
    $("calendar-continue").addEventListener("click",()=>{
        if(current.role&&state[current.role].dates.size){state[current.role].part=0;go(current.role+"-details")}
    });
    function updateSoftware(){
        const other=field("dj","software").value==="Other";
        $("dj-other-software-field").hidden=!other;
        field("dj","otherSoftware").disabled=!other;
        field("dj","otherSoftware").required=other;
        if(!other)field("dj","otherSoftware").value="";
    }
    field("dj","software").addEventListener("change",updateSoftware);
    function dateSummary(r){
        const box=qs('[data-role-dates="'+r+'"]');box.replaceChildren();
        box.append(make("strong","Your proposed dates · venues not confirmed"));
        const list=make("ul");
        allDates(r).forEach(d=>list.append(make("li",formatDate(d.date)+" — "+locationText(d))));
        const edit=make("a","Change dates");edit.href="#"+r+"-calendar";
        box.append(list,edit);
    }
    function fillReview(r){
        const box=qs('[data-review="'+r+'"]');box.replaceChildren();
        const card=make("div");card.append(make("h4",roleName(r)+" information"));
        const dl=make("dl");
        for(const [key,label] of Object.entries(fieldLabels[r])){
            const input=field(r,key);
            if(!input||input.disabled||key==="otherSoftware"&&field(r,"software").value!=="Other")continue;
            dl.append(make("dt",label),make("dd",input.value.trim()||"Not provided"));
        }
        card.append(dl);box.append(card);
        const dates=make("div");dates.append(make("h4","Proposed dates"));
        const list=make("ul");for(const d of allDates(r))list.append(make("li",formatDate(d.date)+" — Venue: "+locationText(d)));
        dates.append(list);box.append(dates);
    }
    function renderForm(r,move=true){
        dateSummary(r);
        const f=formOf(r),part=state[r].part;
        qsa("[data-part]",f).forEach(el=>el.hidden=Number(el.dataset.part)!==part);
        const scope=f.closest(".journey-form");
        qsa(".journey-form-tab",scope).forEach((el,i)=>{
            el.classList.toggle("current",i===part);el.classList.toggle("done",i<part);
            if(i===part)el.setAttribute("aria-current","step");
            else el.removeAttribute("aria-current");
        });
        qs('[data-form-back="'+r+'"]').hidden=part===0;
        qs('[data-form-next="'+r+'"]').textContent=part===2?"Submit interest (preview) →":"Continue →";
        if(part===2)fillReview(r);
        if(move){const title=qs('[data-part="'+part+'"] h3',f);title.tabIndex=-1;title.focus({preventScroll:true});scope.scrollIntoView({block:"start",behavior:"instant"})}
    }
    function validatePart(r,part){
        const panel=qs('[data-part="'+part+'"]',formOf(r));
        for(const el of qsa("input,textarea,select",panel)){
            if(el.disabled)continue;
            el.setCustomValidity("");
            if(el.type==="tel"&&el.value.trim()&&(!/^[+\d\s().-]+$/.test(el.value)||el.value.replace(/\D/g,"").length<7||el.value.replace(/\D/g,"").length>15))el.setCustomValidity("Enter a valid mobile / WhatsApp number.");
            if(el.required && el.type!=="checkbox"&&!el.value.trim())el.setCustomValidity("Please complete this field.");
            if(!el.reportValidity())return false;
        }
        return true;
    }
    function nextPart(r){
        const part=state[r].part;
        if(!validatePart(r,part))return;
        if(part<2){state[r].part++;renderForm(r);return}
        if(!state[r].dates.size){go(r+"-calendar");return}
        // Revalidate all earlier inputs, reveal the affected pane if anything changed.
        for(let p=0;p<2;p++){
            state[r].part=p;renderForm(r,false);
            if(!validatePart(r,p)){renderForm(r);return}
        }
        // This is a local demonstration, not a real submission. Clear typed details.
        formOf(r).reset();
        qsa("input,select,textarea",formOf(r)).forEach(e=>e.setCustomValidity(""));
        qs('[data-review="'+r+'"]').replaceChildren();
        state[r].part=0;state[r].dates.clear();state[r].complete=true;
        if(r==="dj")updateSoftware();
        go(r+"-complete");
    }
    for(const r of roles){
        const f=formOf(r);
        f.addEventListener("submit",e=>{e.preventDefault()});
        f.addEventListener("input",e=>{e.target.setCustomValidity?.("");if(e.target.name!=="understand")field(r,"understand").checked=false;state[r].complete=false;});
        $(r+"-sample-details").addEventListener("click",()=>{
            for(const [name,value] of Object.entries(samples[r])){
                field(r,name).value=value;field(r,name).setCustomValidity("");
            }
            if(r==="host")field(r,"availableTimes").value=allDates(r).map(d=>formatDate(d.date)+": 6 PM–11 PM (example)").join("\n");
            if(r==="dj")updateSoftware();
            field(r,"understand").checked=false;
        });
        qs('[data-form-back="'+r+'"]').addEventListener("click",()=>{state[r].part=Math.max(0,state[r].part-1);renderForm(r)});
        qs('[data-form-next="'+r+'"]').addEventListener("click",()=>nextPart(r));
    }
    const header=qs("body > header"),menu=$("menu-toggle");
    header.classList.add("menu-ready");
    function setMenu(open){header.classList.toggle("menu-open",open);menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close menu":"Open menu")}
    menu.addEventListener("click",()=>setMenu(!header.classList.contains("menu-open")));
    document.addEventListener("click",e=>{if(!header.contains(e.target)||e.target.closest("header a"))setMenu(false)});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&header.classList.contains("menu-open")){setMenu(false);menu.focus()}});
    const measure=()=>document.documentElement.style.setProperty("--header-height",header.offsetHeight+"px");
    measure();if("ResizeObserver" in window)new ResizeObserver(measure).observe(header);else addEventListener("resize",measure);
    updateSoftware();
    addEventListener("hashchange",showRoute);
    showRoute();
})();
