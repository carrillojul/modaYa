let lastScrollTop = 0;
const nav = document.querySelector('.main-nav');

window.addEventListener('scroll', function() {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;

   
    if (scrollTop > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }

   
    if (scrollTop < lastScrollTop) {
        
        nav.style.top = '0';
    } else {
        
        nav.style.top = '-80px';
    }
    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop; 
});


const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', function() {
    navLinks.classList.toggle('active');
});
