(()=>{
    const header=document.getElementById('header'), hamburger=document.getElementById('hamburger'), mobileNav=document.getElementById('mobile-nav');
    function setMenu(open) {
        hamburger.classList.toggle('open',open);
        mobileNav.classList.toggle('open',open);
        hamburger.setAttribute('aria-expanded',String(open));
    }
    hamburger.addEventListener('click',()=>setMenu(!mobileNav.classList.contains('open')));
    mobileNav.addEventListener('click',e=>{
        if(e.target.closest('a,button')){setMenu(false);hamburger.focus({preventScroll:true})}
    });
    document.addEventListener('click',e=>{
        if(!mobileNav.contains(e.target)&&!hamburger.contains(e.target))setMenu(false);
    });
    document.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&mobileNav.classList.contains('open')){setMenu(false);hamburger.focus({preventScroll:true})}
    });
    document.addEventListener('focusin',e=>{if(!header.contains(e.target))setMenu(false)});
})();
