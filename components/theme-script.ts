// The page is dark unless the visitor has chosen light before.
export const themeScript = `try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch{}`
