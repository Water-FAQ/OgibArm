try {
 const choice=localStorage.getItem('ogibarm.theme');
 if(choice==='dark'||choice==='light')document.documentElement.dataset.theme=choice;
} catch {}
