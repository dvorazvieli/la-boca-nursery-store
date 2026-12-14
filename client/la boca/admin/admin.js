document.addEventListener("DOMContentLoaded", () => {
    const tabs = document.querySelectorAll(".tab");
    const iframe = document.getElementById("contentFrame");
  
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        iframe.setAttribute("src", tab.getAttribute("data-url"));
      });
    });
  });
  