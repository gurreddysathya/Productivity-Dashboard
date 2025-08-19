

const todoForm =document.getElementById("todo-form");
const todoInput=document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");

todoForm.addEventListener("submit",function(e)
{
e.preventDefault();
const taskText = todoInput.value.trim();
if(taskText !=="")
    {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = taskText;
    
    const CompleteBtn = document.createElement("button");
    CompleteBtn.textContent = "✔";
    CompleteBtn.classList.add("complete");
    CompleteBtn.style.marginLeft = "10px";
    CompleteBtn.addEventListener("click", function() {
            span.style.textDecoration =
                span.style.textDecoration === "line-through"
                ? "none"
                : "line-through";
        });

       const deleteBtn = document.createElement("button");
       deleteBtn.textContent = "🗑";
       deleteBtn.classList.add("delete");
       deleteBtn.style.marginLeft="5px";
       deleteBtn.addEventListener("click",function(){
        li.remove();
       });

       const btnGroup = document.createElement("div");
       btnGroup.appendChild(CompleteBtn);
       btnGroup.appendChild(deleteBtn);

       li.appendChild(span);
       li.appendChild(CompleteBtn);
       li.appendChild(deleteBtn);
       todoList.appendChild(li);

       todoList.scrollTop = todoList.scrollHeight;

       todoInput.value="";
}
});


const notesInput = document.getElementById("notes-input");
const saveNotesBtn = document.getElementById("save-notes");

if(localStorage.getItem("notes")){
    notesInput.value = localStorage.getItem("notes");
}
saveNotesBtn.addEventListener("click" , function(){
    localStorage.setItem("notes" , notesInput.value);
    alert("Notes saved!");
});


const themeToggle = document.getElementById("theme-toggle");

if(localStorage.getItem("theme")==="dark"){
    document.body.classList.add("dark-mode");
    themeToggle.textContent ="☀️";
}

themeToggle.addEventListener("click" , function(){
    document.body.classList.toggle("dark-mode");

    if(document.body.classList.contains("dark-mode")){
        themeToggle.textContent = "☀️";
        localStorage.setItem("theme","dark");
    }else{
        themeToggle.textContent="🌙";
        localStorage.setItem("theme","light");
    }
});

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const weatherResult = document.getElementById("weather-result");

weatherForm.addEventListener("submit" , async function(e)
{
 e.preventDefault();
  
 const city = cityInput.value.trim();
 if(!city) return ;

 const apiKey = "5134be7423b85acc2409c28c93c611d9";
 const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
;
   
 weatherResult.innerHTML = `<div class="loader"></div>`;

 try{
    const res = await fetch(url);
    if(!res.ok) throw new Error("City not found");
    const data = await res.json();

    weatherResult.innerHTML = `
    <p><strong>${data.name}, ${data.sys.country}</strong></p>
    <p>🌡 Temp: ${data.main.temp}°C</p>
    <p>☁ Weather: ${data.weather[0].description}</p>
    <p>💨 Wind: ${data.wind.speed} m/s</p>
    
    `;
 } catch(err){
    weatherResult.innerHTML = `<p style = "color:red;">${err.message}</p>`
 }
 cityInput.value = "";
});


document.addEventListener("DOMContentLoaded", () => {
  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");

  // Guard: if IDs are wrong, fail loudly in console instead of silently
  if (!quoteText || !quoteAuthor) {
    console.error("Missing #quote-text or #quote-author in the DOM.");
    return;
  }

  async function fetchWithTimeout(url, ms = 8000) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, {
        signal: ctrl.signal,
        cache: "no-store",
        mode: "cors",
      });
      return res;
    } finally {
      clearTimeout(id);
    }
  }

  async function getQuote() {
    quoteText.textContent = "Fetching quote…";
    quoteAuthor.textContent = "";

    // Try Quotable first (may fail if SSL is being intercepted)
    try {
      const r1 = await fetchWithTimeout("https://api.quotable.io/random");
      console.log("Quotable status:", r1.status);
      if (!r1.ok) throw new Error(`Quotable failed: ${r1.status}`);
      const d1 = await r1.json();
      if (!d1?.content || !d1?.author) throw new Error("Quotable JSON shape unexpected");
      return { text: d1.content, author: d1.author, source: "Quotable" };
    } catch (e1) {
      console.warn("Quotable error:", e1);
    }

    // Fallback: ZenQuotes (array response)
    try {
      const r2 = await fetchWithTimeout("https://zenquotes.io/api/random");
      console.log("ZenQuotes status:", r2.status);
      if (!r2.ok) throw new Error(`ZenQuotes failed: ${r2.status}`);
      const d2 = await r2.json();
      const q = d2?.[0]?.q;
      const a = d2?.[0]?.a;
      if (!q || !a) throw new Error("ZenQuotes JSON shape unexpected");
      return { text: q, author: a, source: "ZenQuotes" };
    } catch (e2) {
      console.warn("ZenQuotes error:", e2);
    }

    // Final local fallback so the UI never looks broken
    return {
      text: "Stay patient. Even slow progress is still progress.",
      author: "Unknown",
      source: "Local fallback",
    };
  }

  async function renderQuote() {
    try {
      const q = await getQuote();
      quoteText.textContent = `"${q.text}"`;
      quoteAuthor.textContent = `— ${q.author}`;
      console.log("Quote source:", q.source);
    } catch (err) {
      console.error("Error fetching quote:", err);
      quoteText.textContent = "Could not load quote 😢";
      quoteAuthor.textContent = "";
    }
  }

  renderQuote();
  setInterval(renderQuote, 60 * 60 * 1000);
});


const display = document.getElementById("stopwatch-display");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");

let timer = null;  // will hold setInterval reference
let seconds = 0;   // track total seconds
let isRunning = false;

// Format time as HH:MM:SS
function formatTime(sec) {
  const hrs = String(Math.floor(sec / 3600)).padStart(2, "0");
  const mins = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const secs = String(sec % 60).padStart(2, "0");
  return `${hrs}:${mins}:${secs}`;
}

// Update display every second
function updateDisplay() {
  display.textContent = formatTime(seconds);
}

// Start button
startBtn.addEventListener("click", function() {
  if (!isRunning) {
    isRunning = true;
    timer = setInterval(() => {
      seconds++;
      updateDisplay();
    }, 1000);
  }
});

// Pause button
pauseBtn.addEventListener("click", function() {
  clearInterval(timer);
  isRunning = false;
});

// Reset button
resetBtn.addEventListener("click", function() {
  clearInterval(timer);
  seconds = 0;
  isRunning = false;
  updateDisplay();
});
