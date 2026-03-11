import { useState, useEffect, useRef } from "react";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=DM+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0c0f1a; --surface: #131726; --surface2: #1b2035;
    --border: #252d45; --border2: #2f3a5a;
    --orange: #f97316; --orange-dim: #c2530e; --orange-glow: rgba(249,115,22,0.15);
    --blue: #60a5fa; --green: #34d399; --red: #f87171; --purple: #a78bfa;
    --text: #e2e8f0; --text-dim: #94a3b8; --text-faint: #475569;
    --code-bg: #0a0d18; --code-key: #93c5fd; --code-str: #86efac;
    --code-cmt: #4b5563; --code-num: #fbbf24; --code-ann: #c084fc;
  }
  html, body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 15px; line-height: 1.6; }
  h1,h2,h3,h4 { font-family: 'Syne', sans-serif; }
  .scrollbar::-webkit-scrollbar { width: 5px; } 
  .scrollbar::-webkit-scrollbar-track { background: var(--bg); }
  .scrollbar::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }
  
  @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse-ring { 0%,100%{transform:scale(1);opacity:1;} 50%{transform:scale(1.08);opacity:0.7;} }
  @keyframes slide-in { from{transform:translateX(-20px);opacity:0;} to{transform:translateX(0);opacity:1;} }
  @keyframes confetti-pop { 0%{transform:scale(0) rotate(-10deg);} 60%{transform:scale(1.15) rotate(3deg);} 100%{transform:scale(1) rotate(0);} }

  .fade-up { animation: fadeUp 0.4s ease both; }
  .slide-in { animation: slide-in 0.3s ease both; }
  
  .nav-btn { 
    display:flex; align-items:center; gap:10px; width:100%; padding:11px 14px;
    background:transparent; border:none; cursor:pointer; border-radius:10px;
    font-family:'DM Sans',sans-serif; font-size:13.5px; color:var(--text-dim);
    transition:all 0.2s; text-align:left;
  }
  .nav-btn:hover { background:var(--surface2); color:var(--text); }
  .nav-btn.active { background:var(--orange-glow); color:var(--orange); border:1px solid rgba(249,115,22,0.3); }
  .nav-btn.done { color:var(--green); }
  
  .code-block {
    font-family:'JetBrains Mono',monospace; font-size:13px; line-height:1.75;
    background:var(--code-bg); border:1px solid var(--border);
    border-left:3px solid var(--orange); border-radius:10px;
    padding:18px 20px; overflow-x:auto; white-space:pre;
  }
  .code-keyword { color:var(--code-key); font-weight:600; }
  .code-string { color:var(--code-str); }
  .code-comment { color:var(--code-cmt); font-style:italic; }
  .code-number { color:var(--code-num); }
  .code-annotation { color:var(--code-ann); }
  .code-class { color:#fcd34d; }
  .code-method { color:#67e8f9; }

  .quiz-opt {
    display:flex; align-items:flex-start; gap:12px; padding:13px 16px;
    border:1.5px solid var(--border); border-radius:10px; margin:8px 0;
    cursor:pointer; background:var(--surface); transition:all 0.2s;
    font-size:14px;
  }
  .quiz-opt:hover:not(.locked) { border-color:var(--orange); background:var(--surface2); }
  .quiz-opt.correct { border-color:var(--green) !important; background:rgba(52,211,153,0.08); }
  .quiz-opt.wrong { border-color:var(--red) !important; background:rgba(248,113,113,0.08); }
  .quiz-opt.selected { border-color:var(--orange); }
  .quiz-opt.locked { cursor:default; }
  
  .hf-card {
    background: linear-gradient(135deg, #111827 0%, #1a1f35 100%);
    border:1px solid var(--border2); border-radius:14px; padding:20px;
    margin:20px 0; position:relative; overflow:hidden;
  }
  .hf-card::after {
    content:''; position:absolute; top:-30px; right:-30px;
    width:120px; height:120px; background:radial-gradient(circle,rgba(96,165,250,0.12),transparent 70%);
    border-radius:50%;
  }
  .tip-card { border-color:#365314; background:rgba(20,40,10,0.6); }
  .warn-card { border-color:#7c2d12; background:rgba(40,15,10,0.6); }
  .concept-card { border-color:rgba(167,139,250,0.3); background:rgba(15,10,40,0.6); }
  
  .prog-fill { height:100%; background:linear-gradient(90deg,var(--orange),#fb923c); border-radius:3px; transition:width 0.6s cubic-bezier(0.4,0,0.2,1); }
  
  .tag {
    display:inline-block; padding:2px 10px; border-radius:20px; font-size:11px;
    font-weight:700; text-transform:uppercase; letter-spacing:0.6px; font-family:'Syne',sans-serif;
  }
  .tag-beginner { background:rgba(52,211,153,0.15); color:var(--green); border:1px solid rgba(52,211,153,0.3); }
  .tag-intermediate { background:rgba(249,115,22,0.15); color:var(--orange); border:1px solid rgba(249,115,22,0.3); }
  .tag-advanced { background:rgba(248,113,113,0.15); color:var(--red); border:1px solid rgba(248,113,113,0.3); }

  .challenge-box {
    background:var(--surface); border:1.5px dashed var(--border2); border-radius:14px; padding:22px;
    margin:24px 0;
  }
  .challenge-item {
    display:flex; align-items:flex-start; gap:12px; padding:10px 0; border-bottom:1px solid var(--border);
    cursor:pointer; font-size:14px;
  }
  .challenge-item:last-child { border-bottom:none; }
  .cb-box {
    width:20px; height:20px; min-width:20px; border-radius:5px; border:2px solid var(--border2);
    display:flex; align-items:center; justify-content:center; transition:all 0.2s; margin-top:2px;
    font-size:12px;
  }
  .cb-box.checked { background:var(--green); border-color:var(--green); color:#000; }
  
  .section-title {
    font-family:'Syne',sans-serif; font-size:18px; font-weight:700; color:var(--text);
    display:flex; align-items:center; gap:10px; margin:28px 0 14px;
  }
  .section-title::after { content:''; flex:1; height:1px; background:var(--border); }

  .diagram-box {
    background:var(--code-bg); border:1px solid var(--border); border-radius:12px;
    padding:20px; margin:16px 0; font-family:'JetBrains Mono',monospace; font-size:13px;
    line-height:2; color:var(--text-dim);
  }
  .diagram-box .hl { color:var(--orange); font-weight:600; }
  .diagram-box .bl { color:var(--blue); }
  .diagram-box .gl { color:var(--green); }
  .diagram-box .pl { color:var(--purple); }
  
  .score-badge {
    display:inline-flex; align-items:center; gap:6px; padding:6px 14px;
    background:var(--orange-glow); border:1px solid rgba(249,115,22,0.4); border-radius:20px;
    font-weight:700; font-size:13px; color:var(--orange);
  }
  
  .complete-banner {
    background:linear-gradient(135deg,rgba(52,211,153,0.15),rgba(52,211,153,0.05));
    border:1.5px solid rgba(52,211,153,0.4); border-radius:14px; padding:22px;
    text-align:center; animation: confetti-pop 0.5s ease both;
  }
  
  button.primary-btn {
    background:var(--orange); color:#000; font-weight:700; border:none;
    padding:10px 22px; border-radius:9px; cursor:pointer; font-family:'Syne',sans-serif;
    font-size:14px; transition:all 0.2s;
  }
  button.primary-btn:hover { background:#fb923c; transform:translateY(-1px); }
  button.ghost-btn {
    background:transparent; color:var(--text-dim); border:1.5px solid var(--border);
    padding:8px 18px; border-radius:9px; cursor:pointer; font-family:'DM Sans',sans-serif;
    font-size:13px; transition:all 0.2s;
  }
  button.ghost-btn:hover { border-color:var(--border2); color:var(--text); }
  
  .tab { padding:7px 16px; border-radius:8px; cursor:pointer; font-size:13.5px; font-weight:500;
    border:1.5px solid transparent; transition:all 0.2s; }
  .tab.active { background:var(--orange-glow); border-color:rgba(249,115,22,0.4); color:var(--orange); }
  .tab:not(.active) { color:var(--text-dim); }
  .tab:not(.active):hover { background:var(--surface2); color:var(--text); }

  .key-concept {
    display:flex; gap:14px; padding:14px; background:var(--surface2); border-radius:10px; margin:10px 0;
  }
  .key-icon { font-size:22px; line-height:1; }
`;

// ─── Syntax Highlighter ──────────────────────────────
const KEYWORDS = new Set(['public','private','protected','class','interface','abstract','extends','implements',
  'static','final','void','new','return','this','super','import','package','throws','throw',
  'try','catch','finally','if','else','for','while','do','break','continue','switch','case',
  'default','null','true','false','instanceof','enum','boolean','int','double','float','long',
  'short','byte','char','String','var']);

function highlight(code) {
  const lines = code.split('\n');
  return lines.map((line, li) => {
    // Comment line
    if (line.trimStart().startsWith('//')) {
      return <div key={li}><span className="code-comment">{line}</span></div>;
    }
    // Tokenize
    const tokens = [];
    let i = 0;
    while (i < line.length) {
      // String literal
      if (line[i] === '"') {
        let j = i + 1;
        while (j < line.length && !(line[j] === '"' && line[j-1] !== '\\')) j++;
        tokens.push(<span key={i} className="code-string">{line.slice(i, j+1)}</span>);
        i = j + 1; continue;
      }
      // Char literal
      if (line[i] === "'") {
        let j = i + 1;
        while (j < line.length && line[j] !== "'") j++;
        tokens.push(<span key={i} className="code-string">{line.slice(i, j+1)}</span>);
        i = j + 1; continue;
      }
      // Annotation
      if (line[i] === '@') {
        let j = i;
        while (j < line.length && /\w/.test(line[j])) j++;
        tokens.push(<span key={i} className="code-annotation">{line.slice(i, j)}</span>);
        i = j; continue;
      }
      // Number
      if (/\d/.test(line[i]) && (i === 0 || /\W/.test(line[i-1]))) {
        let j = i;
        while (j < line.length && /[\d.LlFf]/.test(line[j])) j++;
        tokens.push(<span key={i} className="code-number">{line.slice(i, j)}</span>);
        i = j; continue;
      }
      // Word (keyword or identifier)
      if (/[a-zA-Z_$]/.test(line[i])) {
        let j = i;
        while (j < line.length && /\w/.test(line[j])) j++;
        const word = line.slice(i, j);
        // Check if next non-space is '(' → method
        const rest = line.slice(j).trimStart();
        if (KEYWORDS.has(word)) {
          tokens.push(<span key={i} className="code-keyword">{word}</span>);
        } else if (rest.startsWith('(')) {
          tokens.push(<span key={i} className="code-method">{word}</span>);
        } else if (/^[A-Z]/.test(word)) {
          tokens.push(<span key={i} className="code-class">{word}</span>);
        } else {
          tokens.push(<span key={i}>{word}</span>);
        }
        i = j; continue;
      }
      tokens.push(<span key={i}>{line[i]}</span>);
      i++;
    }
    return <div key={li}>{tokens.length ? tokens : <span>{'\u00A0'}</span>}</div>;
  });
}

function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ position:'relative', margin:'16px 0' }}>
      <div className="code-block">{highlight(code)}</div>
      <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(()=>setCopied(false),2000); }}
        style={{ position:'absolute', top:10, right:10, background:'var(--surface2)', border:'1px solid var(--border)',
          color:'var(--text-dim)', padding:'3px 10px', borderRadius:6, cursor:'pointer', fontSize:11 }}>
        {copied ? '✓ Copied' : 'Copy'}
      </button>
    </div>
  );
}

// ─── Module Data ─────────────────────────────────────
const MODULES = [
  {
    id: 0, icon: '☕', title: 'How Java Works',
    tag: 'beginner', tagLabel: 'Beginner',
    subtitle: 'JVM, bytecode, platform independence & your first program',
    sections: [
      {
        id: 'jvm', label: 'The Java Story', content: () => (
          <div>
            <p style={{color:'var(--text-dim)', marginBottom:16}}>
              Java was born in 1995 at Sun Microsystems with one radical idea: <strong style={{color:'var(--text)'}}>write once, run anywhere</strong>. 
              Before Java, programs compiled for Windows refused to run on Mac. Java solved this with an ingenious layer called the <strong style={{color:'var(--orange)'}}>Java Virtual Machine (JVM)</strong>.
            </p>
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First Insight</div>
              <p style={{fontSize:14, color:'var(--text-dim)'}}>
                Think of the JVM like a universal translator. Your code speaks "Java bytecode" — a language no real CPU understands. 
                The JVM on <em>each platform</em> translates it into machine code that <em>that platform</em> understands. 
                Your code stays the same; the JVM handles the differences.
              </p>
            </div>
            <div className="diagram-box">
              <div><span className="hl">Your Code (HelloWorld.java)</span></div>
              <div>        ↓  <span className="bl">javac compiler</span></div>
              <div><span className="gl">Bytecode (HelloWorld.class)</span>  ← platform-neutral</div>
              <div>        ↓</div>
              <div>┌──────────────────────────────────────┐</div>
              <div>│  <span className="hl">JVM on Windows</span>  │  <span className="hl">JVM on Mac</span>  │  <span className="hl">JVM on Linux</span>  │</div>
              <div>│  translates for  │  translates for  │  translates for  │</div>
              <div>│  Windows CPU     │  Mac CPU         │  Linux CPU       │</div>
              <div>└──────────────────────────────────────┘</div>
            </div>
            <div className="key-concept">
              <span className="key-icon">🔑</span>
              <div><strong>JVM ≠ JDK.</strong> The <strong style={{color:'var(--blue)'}}>JDK</strong> (Java Development Kit) = JVM + compiler + tools. 
              You install the JDK to <em>build</em> Java. End users only need the <strong style={{color:'var(--green)'}}>JRE</strong> (Java Runtime Environment) to <em>run</em> it.</div>
            </div>
          </div>
        )
      },
      {
        id: 'firstprog', label: 'First Program', content: () => (
          <div>
            <p style={{color:'var(--text-dim)', marginBottom:16}}>Every Java program needs at minimum a <strong style={{color:'var(--orange)'}}>class</strong> and a <strong style={{color:'var(--orange)'}}>main method</strong>. This is your launchpad.</p>
            <CodeBlock code={`public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        System.out.print("No newline here");
        System.out.println("  ← still same line");
    }
}`} />
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, margin:'16px 0'}}>
              {[
                {term:'public class HelloWorld', desc:'Declares a class named HelloWorld. The file MUST be named HelloWorld.java'},
                {term:'public static void main', desc:'The entry point. JVM calls this exact signature to start your program'},
                {term:'String[] args', desc:'Command-line arguments passed in. Usually ignored for now'},
                {term:'System.out.println', desc:'Print to console + add a newline. println vs print: newline or not'},
              ].map((k,i)=>(
                <div key={i} style={{background:'var(--surface2)', padding:'13px 15px', borderRadius:10, borderLeft:'3px solid var(--orange)'}}>
                  <div style={{fontFamily:'JetBrains Mono', fontSize:12, color:'var(--orange)', marginBottom:6}}>{k.term}</div>
                  <div style={{fontSize:13, color:'var(--text-dim)'}}>{k.desc}</div>
                </div>
              ))}
            </div>
            <div className="hf-card tip-card">
              <div style={{color:'var(--green)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:8}}>💡 Compile & Run</div>
              <CodeBlock code={`# Step 1: Compile
javac HelloWorld.java    # creates HelloWorld.class

# Step 2: Run
java HelloWorld          # JVM runs the bytecode

# Output:
# Hello, World!
# No newline here  ← still same line`} />
            </div>
          </div>
        )
      }
    ],
    quiz: [
      { q: 'What does the JVM do?', opts: ['Compiles .java files into .class files','Translates bytecode into machine code for the local platform','Stores your source code online','Connects Java to the internet'], ans: 1, explain: 'The compiler (javac) creates bytecode. The JVM then translates that bytecode into native machine instructions for whichever OS is running it.' },
      { q: 'Which file extension does the Java compiler produce?', opts: ['.java', '.exe', '.class', '.jvm'], ans: 2, explain: '.class files contain platform-neutral bytecode. The JVM on each machine then runs this bytecode.' },
      { q: 'What is wrong with this class declaration? → class helloWorld { }', opts: ['Missing semicolon','Class names must start with uppercase — should be HelloWorld','The file name must match, but the class name is fine','Nothing is wrong'], ans: 1, explain: 'Java convention: class names use PascalCase (each word capitalized). Also the .java filename must exactly match the public class name.' },
      { q: 'What does System.out.print() do vs System.out.println()?', opts: ['They are identical','print() adds a newline; println() does not','println() adds a newline; print() does not','print() is for numbers; println() is for text'], ans: 2, explain: 'println = "print line" — it appends \\n after the output, moving the cursor to the next line. print leaves the cursor on the same line.' },
      { q: "You write: java HelloWorld → error says 'Main class not found'. What's most likely wrong?", opts: ['You forgot the semicolons','The class name in the file doesn\'t match HelloWorld','Java is not installed','Your computer doesn\'t support Java'], ans: 1, explain: 'Java is case-sensitive. If your file says `class Helloworld` but you run `java HelloWorld`, it won\'t find the main class. Always match exactly.' },
    ],
    challenges: ['Write a program that prints a 5-line ASCII art Java logo using println statements','Add a second class (not public) inside HelloWorld.java and call a method from it','Modify your program to print the current Java version using System.getProperty("java.version")']
  },
  {
    id: 1, icon: '📦', title: 'Variables & Types',
    tag: 'beginner', tagLabel: 'Beginner',
    subtitle: 'Primitives, Strings, type casting, and the Stack vs Heap',
    sections: [
      {
        id: 'primitives', label: 'Primitive Types', content: () => (
          <div>
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First Insight</div>
              <p style={{fontSize:14, color:'var(--text-dim)'}}>
                Java has two kinds of values: <strong style={{color:'var(--orange)'}}>primitives</strong> (simple, direct values — like int 42) 
                and <strong style={{color:'var(--blue)'}}>objects</strong> (complex, live on the Heap — like a String or ArrayList). 
                Primitives live on the Stack and are fast. Objects live on the Heap and are flexible.
              </p>
            </div>
            <table style={{width:'100%', borderCollapse:'collapse', margin:'16px 0', fontSize:13}}>
              <thead>
                <tr style={{background:'var(--surface2)', color:'var(--orange)'}}>
                  {['Type','Bits','Range / Notes','Example'].map(h=><th key={h} style={{padding:'10px 14px', textAlign:'left', borderBottom:'1px solid var(--border)'}}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {[
                  ['byte','8','−128 to 127','byte b = 100;'],
                  ['short','16','−32,768 to 32,767','short s = 5000;'],
                  ['int','32','−2.1B to 2.1B','int age = 25;'],
                  ['long','64','Very large','long pop = 8_000_000_000L;'],
                  ['float','32','~7 decimal digits','float pi = 3.14f;'],
                  ['double','64','~15 decimal digits','double price = 9.99;'],
                  ['boolean','1','true / false','boolean on = true;'],
                  ['char','16','Unicode character',"char c = 'A';"],
                ].map(([t,b,r,e],i)=>(
                  <tr key={i} style={{background: i%2===0?'var(--surface)':'transparent'}}>
                    <td style={{padding:'9px 14px', color:'var(--blue)', fontFamily:'JetBrains Mono', fontWeight:600, borderBottom:'1px solid var(--border)'}}>{t}</td>
                    <td style={{padding:'9px 14px', color:'var(--text-dim)', borderBottom:'1px solid var(--border)'}}>{b}</td>
                    <td style={{padding:'9px 14px', color:'var(--text-dim)', borderBottom:'1px solid var(--border)'}}>{r}</td>
                    <td style={{padding:'9px 14px', fontFamily:'JetBrains Mono', fontSize:12, color:'var(--green)', borderBottom:'1px solid var(--border)'}}>{e}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <CodeBlock code={`// Declare and assign
int    age      = 25;
double salary   = 85_000.50;   // underscores for readability
boolean active  = true;
char   initial  = 'J';

// Constants — use final
final double PI = 3.14159;
// PI = 3.0;  ← compile error! can't reassign final

// Integer division — watch out!
int result = 7 / 2;        // result = 3, NOT 3.5
double exact = 7.0 / 2;   // exact = 3.5`} />
          </div>
        )
      },
      {
        id: 'strings', label: 'Strings & Input', content: () => (
          <div>
            <p style={{color:'var(--text-dim)', marginBottom:16}}>
              <strong style={{color:'var(--text)'}}>String</strong> is not a primitive — it's a class. It's immutable (can't be changed after creation) and lives on the Heap.
            </p>
            <CodeBlock code={`String name = "Alice";
String greeting = "Hello, " + name + "!";   // concatenation

// String methods — super useful
System.out.println(name.length());           // 5
System.out.println(name.toUpperCase());      // ALICE
System.out.println(name.charAt(0));          // A
System.out.println(name.contains("lic"));    // true
System.out.println(name.replace("A","a"));  // alice
System.out.println("  hi  ".trim());         // "hi"

// ⚠️ Never compare Strings with ==
String s1 = new String("Java");
String s2 = new String("Java");
System.out.println(s1 == s2);          // false (different objects)
System.out.println(s1.equals(s2));     // true  ← always use this`} />
            <div className="hf-card warn-card">
              <div style={{color:'var(--red)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:8}}>⚠️ Common Gotcha: == vs .equals()</div>
              <p style={{fontSize:14, color:'var(--text-dim)'}}>
                <code style={{color:'var(--orange)'}}>==</code> checks if two variables point to the <em>same object in memory</em>. 
                <code style={{color:'var(--green)'}}>.equals()</code> checks if two Strings have the <em>same content</em>. 
                For Strings, always use <code style={{color:'var(--green)'}}>.equals()</code>. This trips up every beginner — and many professionals!
              </p>
            </div>
            <CodeBlock code={`// Reading user input with Scanner
import java.util.Scanner;

public class InputDemo {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        
        System.out.print("Enter your name: ");
        String name = sc.nextLine();
        
        System.out.print("Enter your age: ");
        int age = sc.nextInt();
        
        System.out.println("Hi " + name + ", you are " + age);
        
        sc.close();  // good practice
    }
}`} />
          </div>
        )
      },
      {
        id: 'casting', label: 'Type Casting', content: () => (
          <div>
            <p style={{color:'var(--text-dim)', marginBottom:16}}>
              Java sometimes converts types automatically (<strong style={{color:'var(--green)'}}>widening</strong>) and sometimes forces you to be explicit (<strong style={{color:'var(--orange)'}}>narrowing</strong>).
            </p>
            <div className="diagram-box">
              <div><span className="gl">Widening (automatic, safe) — going to a bigger container:</span></div>
              <div>  <span className="bl">byte → short → int → long → float → double</span></div>
              <div style={{marginTop:8}}><span className="hl">Narrowing (manual, risky) — may lose data:</span></div>
              <div>  double → float → long → int → short → byte</div>
            </div>
            <CodeBlock code={`// Widening: automatic
int count = 42;
double d = count;       // fine, int fits in double
System.out.println(d);  // 42.0

// Narrowing: explicit cast required
double pi = 3.99;
int truncated = (int) pi;   // 3 — decimal part just cut off!
System.out.println(truncated);

// String conversions
String numStr = "123";
int parsed = Integer.parseInt(numStr);    // "123" → 123
double dParsed = Double.parseDouble("3.14");

String fromInt = String.valueOf(42);      // 42 → "42"
// or
String fromInt2 = "" + 42;               // also works`} />
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:8}}>🧠 Stack vs Heap (Head First Java, Ch.3)</div>
              <div className="diagram-box" style={{margin:0}}>
                <div><span className="hl">Stack</span>            <span className="bl">Heap</span></div>
                <div>┌──────────────┐   ┌──────────────────────────┐</div>
                <div>│ int x = 5    │   │  String s → ["Hello"]    │</div>
                <div>│ int y = 10   │   │  Dog d → {'{'} name:"Rex" {'}'}   │</div>
                <div>│ ref → ───────┼───┤  ↑ objects live here     │</div>
                <div>└──────────────┘   └──────────────────────────┘</div>
                <div style={{marginTop:8}}><span className="gl">primitives stored directly  │  objects referenced by address</span></div>
              </div>
            </div>
          </div>
        )
      }
    ],
    quiz: [
      { q: 'Which is the correct way to declare a constant in Java?', opts: ['const double PI = 3.14;','final double PI = 3.14;','static double PI = 3.14;','immutable double PI = 3.14;'], ans: 1, explain: 'Java uses the `final` keyword (not `const`). A final variable can only be assigned once.' },
      { q: 'What is the result of: int result = 9 / 2; ?', opts: ['4.5', '4', '5', 'Compile error'], ans: 1, explain: 'Integer division truncates (cuts off) the decimal. 9/2 = 4 remainder 1, so result = 4. To get 4.5, use 9.0/2 or (double)9/2.' },
      { q: 'Why should you use .equals() instead of == for Strings?', opts: ['== is slower','== checks memory address (reference), not content','== only works with numbers','There is no difference'], ans: 1, explain: '== tests if two references point to the exact same object in memory. Two String objects with the same characters will have == return false. .equals() compares the actual text content.' },
      { q: 'What happens when you cast: int n = (int) 9.99; ?', opts: ['n = 10 (rounded up)','n = 9 (truncated, decimal dropped)','Compile error','Runtime error'], ans: 1, explain: 'Casting to int simply drops the decimal part — no rounding. (int) 9.99 = 9, (int) 9.01 = 9 too.' },
      { q: 'Which data type should you use for someone\'s bank balance (e.g. $1,523.49)?', opts: ['int (no decimals needed)','float (single precision)','double (preferred for money calculations)','long (for large numbers)'], ans: 2, explain: 'double has 15-16 decimal digits of precision, making it the standard choice. (In production, BigDecimal is used for exact monetary math, but double is the go-to for learning.)' },
    ],
    challenges: ['Create a program that converts temperature: accept Celsius from Scanner, output Fahrenheit AND Kelvin','Build a "variable swap" program: swap two int values WITHOUT using a third variable (hint: use arithmetic)','Write a String analyzer: accept a sentence, print word count (split on spaces), character count, and the sentence reversed']
  },
  {
    id: 2, icon: '🔀', title: 'Control Flow',
    tag: 'beginner', tagLabel: 'Beginner',
    subtitle: 'if/else, switch, for, while, do-while loops & the ternary operator',
    sections: [
      {
        id: 'conditions', label: 'Conditions', content: () => (
          <div>
            <CodeBlock code={`// if / else if / else
int score = 82;

if (score >= 90) {
    System.out.println("Grade: A");
} else if (score >= 80) {
    System.out.println("Grade: B");
} else if (score >= 70) {
    System.out.println("Grade: C");
} else {
    System.out.println("Grade: F");
}

// Ternary operator — one-liner if/else
String result = (score >= 60) ? "PASS" : "FAIL";
System.out.println(result);  // PASS

// Logical operators
boolean adult = (age >= 18);
boolean hasID = true;
if (adult && hasID) { System.out.println("Entry allowed"); }
if (!adult || !hasID) { System.out.println("Entry denied"); }`} />
            <CodeBlock code={`// switch — cleaner than long if/else chains
String day = "Monday";
switch (day) {
    case "Monday":
    case "Tuesday":    // fall-through: both cases run same code
        System.out.println("Early week");
        break;         // CRITICAL: without break, falls to next case
    case "Friday":
        System.out.println("TGIF!");
        break;
    default:
        System.out.println("Midweek");
}

// Modern switch expression (Java 14+)
String msg = switch (day) {
    case "Monday" -> "Start strong!";
    case "Friday" -> "Almost there!";
    default       -> "Keep going!";
};`} />
            <div className="hf-card warn-card">
              <div style={{color:'var(--red)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:8}}>⚠️ The break Trap</div>
              <p style={{fontSize:14, color:'var(--text-dim)'}}>
                Forgetting <code style={{color:'var(--orange)'}}>break</code> in a switch causes <strong>fall-through</strong> — execution keeps running into the next case. 
                This is one of the most common Java bugs. Always add break unless you intentionally want fall-through (like grouping Monday+Tuesday above).
              </p>
            </div>
          </div>
        )
      },
      {
        id: 'loops', label: 'Loops', content: () => (
          <div>
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First: Choosing Your Loop</div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, fontSize:13}}>
                {[
                  {name:'for loop', when:'You know how many times'},
                  {name:'while loop', when:'You repeat until a condition'},
                  {name:'do-while', when:'Run at least once, then check'},
                ].map((l,i)=>(
                  <div key={i} style={{background:'var(--surface)', padding:'12px', borderRadius:10, borderTop:`2px solid var(--${['orange','blue','green'][i]})`}}>
                    <div style={{fontWeight:700, color:`var(--${['orange','blue','green'][i]})`, marginBottom:6}}>{l.name}</div>
                    <div style={{color:'var(--text-dim)', fontSize:12}}>{l.when}</div>
                  </div>
                ))}
              </div>
            </div>
            <CodeBlock code={`// for loop
for (int i = 1; i <= 5; i++) {
    System.out.println("Count: " + i);
}
// init; condition; update — all in one line!

// while loop
int n = 10;
while (n > 0) {
    System.out.println(n);
    n -= 3;   // 10 → 7 → 4 → 1 → stops
}

// do-while — body runs at least once
int choice;
do {
    System.out.print("Enter 1-3: ");
    choice = sc.nextInt();
} while (choice < 1 || choice > 3);

// Enhanced for-each
int[] nums = {10, 20, 30, 40};
for (int num : nums) {
    System.out.println(num);  // reads each element
}

// break and continue
for (int i = 0; i < 10; i++) {
    if (i == 3) continue;   // skip 3, jump to i=4
    if (i == 7) break;      // exit loop entirely
    System.out.print(i + " ");  // prints: 0 1 2 4 5 6
}`} />
            <CodeBlock code={`// Nested loops — classic pattern
for (int row = 1; row <= 3; row++) {
    for (int col = 1; col <= 3; col++) {
        System.out.printf("%4d", row * col);
    }
    System.out.println();   // newline after each row
}
// Output:
//    1   2   3
//    2   4   6
//    3   6   9`} />
          </div>
        )
      }
    ],
    quiz: [
      { q: 'What does the continue statement do inside a loop?', opts: ['Exits the loop immediately','Skips the rest of the current iteration and moves to the next','Restarts the loop from i=0','Causes a compile error in while loops'], ans: 1, explain: 'continue skips remaining statements in the current loop body and jumps back to the loop condition check. break exits the loop entirely.' },
      { q: 'How many times does this loop execute? → for(int i=0; i<5; i+=2)', opts: ['5', '3', '2', '4'], ans: 1, explain: 'i starts at 0, increments by 2 each iteration: 0, 2, 4 — that\'s 3 iterations before i reaches 6 (>= 5) and the loop stops.' },
      { q: 'What is printed? → int x = 5; System.out.println(x > 3 ? "big" : "small");', opts: ['"big"', '"small"', 'true', 'Compile error'], ans: 0, explain: 'The ternary operator evaluates the condition (x > 3 → true), then returns the value after ? ("big"). If false, it would return the value after : ("small").' },
      { q: 'In a switch statement, what happens if you forget to add break?', opts: ['Compile error','RuntimeException','Execution falls through to the next case(s)','The default case runs'], ans: 2, explain: 'Without break, Java continues executing the next case\'s code regardless of whether it matches. This is called "fall-through" and is a very common source of bugs.' },
      { q: 'Which loop guarantees the body runs AT LEAST once?', opts: ['for', 'while', 'do-while', 'All of the above'], ans: 2, explain: 'do-while evaluates the condition AFTER running the body. So the body always runs at least once, then the condition is checked to decide whether to repeat.' },
    ],
    challenges: ['Build FizzBuzz (1–100): print Fizz for multiples of 3, Buzz for 5, FizzBuzz for both','Write a program using nested loops to print a right triangle of * (5 rows tall)','Create a number guessing game using while loop: generate random 1–100, give hints "too high/low", count attempts']
  },
  {
    id: 3, icon: '📋', title: 'Arrays & Collections',
    tag: 'beginner', tagLabel: 'Beginner',
    subtitle: 'Arrays, ArrayList, HashMap — storing multiple values',
    sections: [
      {
        id: 'arrays', label: 'Arrays', content: () => (
          <div>
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First: Arrays Are Objects</div>
              <p style={{fontSize:14, color:'var(--text-dim)'}}>
                An array is an object that holds multiple variables of the <em>same type</em>. The array itself lives on the Heap. 
                It has a <code style={{color:'var(--orange)'}}>length</code> property and is <strong>fixed in size</strong> — once created, it can't grow or shrink. 
                Each slot defaults to 0 (int), 0.0 (double), false (boolean), or null (objects).
              </p>
            </div>
            <CodeBlock code={`// Creating arrays
int[] scores = new int[5];          // [0, 0, 0, 0, 0]
scores[0] = 92;                     // assign by index (0-based!)
scores[4] = 88;

String[] names = {"Alice", "Bob", "Charlie"};  // shorthand

// Accessing and iterating
System.out.println(names[0]);       // Alice
System.out.println(names.length);   // 3

// Traditional for
for (int i = 0; i < scores.length; i++) {
    System.out.println("Score " + i + ": " + scores[i]);
}

// Enhanced for-each (cleaner, use when you don't need index)
for (String name : names) {
    System.out.println(name);
}

// ⚠️ ArrayIndexOutOfBoundsException
System.out.println(names[5]);  // CRASH — only 0,1,2 are valid`} />
            <CodeBlock code={`// 2D Arrays
int[][] grid = new int[3][3];  // 3x3 grid
grid[0][0] = 1;
grid[1][1] = 5;

// Initialize with values
int[][] board = {
    {1, 2, 3},
    {4, 5, 6},
    {7, 8, 9}
};

// Print the board
for (int[] row : board) {
    for (int cell : row) {
        System.out.printf("%3d", cell);
    }
    System.out.println();
}

// Useful Arrays utility
import java.util.Arrays;
int[] arr = {5, 2, 8, 1};
Arrays.sort(arr);                     // [1, 2, 5, 8]
System.out.println(Arrays.toString(arr));  // [1, 2, 5, 8]`} />
          </div>
        )
      },
      {
        id: 'collections', label: 'ArrayList & HashMap', content: () => (
          <div>
            <p style={{color:'var(--text-dim)', marginBottom:16}}>
              Arrays are fixed-size. <strong style={{color:'var(--orange)'}}>ArrayList</strong> grows and shrinks dynamically. 
              <strong style={{color:'var(--blue)'}}> HashMap</strong> stores key-value pairs (like a dictionary).
            </p>
            <CodeBlock code={`import java.util.ArrayList;
import java.util.HashMap;

// ArrayList — dynamic, ordered
ArrayList<String> fruits = new ArrayList<>();
fruits.add("Apple");
fruits.add("Banana");
fruits.add("Cherry");
fruits.add(1, "Blueberry");  // insert at index 1

System.out.println(fruits);          // [Apple, Blueberry, Banana, Cherry]
System.out.println(fruits.size());   // 4
System.out.println(fruits.get(2));   // Banana
fruits.remove("Banana");             // remove by value
fruits.remove(0);                    // remove by index

// Check contains
boolean has = fruits.contains("Apple");  // true

// Loop it
for (String fruit : fruits) {
    System.out.println(fruit);
}`} />
            <CodeBlock code={`// HashMap — key → value (unordered)
HashMap<String, Integer> ages = new HashMap<>();
ages.put("Alice", 25);
ages.put("Bob",   30);
ages.put("Carol", 22);

System.out.println(ages.get("Bob"));      // 30
System.out.println(ages.containsKey("Dave")); // false
ages.remove("Alice");

// Iterate over entries
for (String name : ages.keySet()) {
    System.out.println(name + " is " + ages.get(name));
}

// getOrDefault — safe lookup
int age = ages.getOrDefault("Unknown", -1);  // -1 if not found`} />
            <div className="hf-card concept-card">
              <div style={{color:'var(--purple)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First: Generics &lt;T&gt;</div>
              <p style={{fontSize:14, color:'var(--text-dim)'}}>
                The <code style={{color:'var(--orange)'}}>{'<String>'}</code> in <code>ArrayList{'<String>'}</code> is a <strong>generic type parameter</strong>. 
                It tells Java "this list only holds Strings." Without it, you'd get an ArrayList of Objects and need ugly casting everywhere. 
                Always specify the type — it gives you compile-time safety!
              </p>
            </div>
          </div>
        )
      }
    ],
    quiz: [
      { q: 'What is the index of the last element in an array of length 8?', opts: ['8', '7', '6', '9'], ans: 1, explain: 'Arrays are 0-indexed. An array of length 8 has indices 0 through 7. Accessing index 8 throws ArrayIndexOutOfBoundsException.' },
      { q: 'How do you get the number of elements in an ArrayList named "list"?', opts: ['list.length', 'list.length()', 'list.size()', 'list.count()'], ans: 2, explain: 'Arrays use .length (property). Strings use .length() (method). ArrayLists and other Collections use .size() (method). Easy to mix up!' },
      { q: 'What does ArrayList add at index: fruits.add(1, "Mango") do?', opts: ['Replaces the element at index 1','Inserts "Mango" at index 1, shifting others right','Adds "Mango" to the end','Throws an exception unless list is empty'], ans: 1, explain: 'add(index, element) inserts at that position, shifting existing elements to the right. All their indices increase by 1.' },
      { q: 'Which collection is best for looking up a student name by their ID number?', opts: ['int[] array', 'ArrayList<String>', 'HashMap<Integer, String>', 'String[] array'], ans: 2, explain: 'HashMap gives O(1) average lookup by key. You\'d store HashMap<Integer, String> where key=ID, value=name. Arrays and ArrayLists require scanning all elements to find by a non-index key.' },
      { q: 'What does Arrays.sort(arr) do to the original array?', opts: ['Returns a new sorted copy','Sorts it in-place (modifies the original)','Creates a sorted String representation','Throws exception for unsorted input'], ans: 1, explain: 'Arrays.sort() modifies the array in-place — the original arr is now sorted. It does not return a new array. For a copy, use Arrays.copyOf() first.' },
    ],
    challenges: ['Write a gradebook: store 8 student scores in an int[], compute average, min, max, and count how many passed (>=60)','Build a word frequency counter using HashMap<String,Integer> — count how often each word appears in a sentence','Implement binary search manually on a sorted int[] (without using Arrays.binarySearch)']
  },
  {
    id: 4, icon: '🧱', title: 'Classes & Objects',
    tag: 'intermediate', tagLabel: 'Intermediate',
    subtitle: 'OOP fundamentals — classes, constructors, encapsulation, this keyword',
    sections: [
      {
        id: 'classes', label: 'Classes & Objects', content: () => (
          <div>
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First: Class vs Object</div>
              <div className="diagram-box" style={{margin:'8px 0'}}>
                <div><span className="hl">Class</span> = blueprint / cookie cutter</div>
                <div><span className="gl">Object</span> = the actual cookie made from it</div>
                <div style={{marginTop:8}}>Dog <span className="bl">(class)</span>  →  new Dog("Rex")  →  <span className="gl">rex</span> (object on Heap)</div>
                <div>                     →  new Dog("Bella") →  <span className="gl">bella</span> (different object)</div>
              </div>
            </div>
            <CodeBlock code={`// Class definition
public class Dog {
    // Instance variables (fields) — each Dog gets its own copy
    String name;
    String breed;
    int    age;

    // Constructor — called when you write: new Dog(...)
    public Dog(String name, String breed, int age) {
        this.name  = name;   // 'this' = the current object being created
        this.breed = breed;
        this.age   = age;
    }

    // No-argument constructor (overloading)
    public Dog() {
        this("Unknown", "Mixed", 0);  // calls the other constructor
    }

    // Instance methods — behavior
    public void bark() {
        System.out.println(name + " says: Woof!");
    }

    public String describe() {
        return name + " is a " + age + " year old " + breed;
    }
}

// ─── In main ───
Dog rex   = new Dog("Rex",   "Labrador", 3);
Dog bella = new Dog("Bella", "Poodle",   5);
Dog anon  = new Dog();  // uses no-arg constructor

rex.bark();               // Rex says: Woof!
System.out.println(bella.describe());  // Bella is a 5 year old Poodle`} />
          </div>
        )
      },
      {
        id: 'encap', label: 'Encapsulation', content: () => (
          <div>
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First: Encapsulation — Keep your data safe</div>
              <p style={{fontSize:14, color:'var(--text-dim)'}}>
                Imagine if anyone could reach into a Dog object and set <code>age = -500</code>. That's chaos. 
                Encapsulation means making fields <strong style={{color:'var(--orange)'}}>private</strong> and providing controlled access through 
                <strong style={{color:'var(--green)'}}> getter/setter methods</strong>. The setter can validate before accepting a value.
              </p>
            </div>
            <CodeBlock code={`public class BankAccount {
    private String owner;
    private double balance;        // private = only accessible inside this class
    private ArrayList<String> history = new ArrayList<>();

    public BankAccount(String owner, double initialBalance) {
        this.owner = owner;
        if (initialBalance < 0) throw new IllegalArgumentException("Can't start negative");
        this.balance = initialBalance;
    }

    // Getter — read-only access
    public double getBalance() { return balance; }
    public String getOwner()   { return owner; }

    // Controlled modification
    public void deposit(double amount) {
        if (amount <= 0) { System.out.println("Invalid amount"); return; }
        balance += amount;
        history.add("+ $" + amount);
    }

    public boolean withdraw(double amount) {
        if (amount > balance) {
            System.out.println("Insufficient funds!");
            return false;
        }
        balance -= amount;
        history.add("- $" + amount);
        return true;
    }

    public void printStatement() {
        System.out.println("Account: " + owner + "  Balance: $" + balance);
        for (String h : history) System.out.println("  " + h);
    }
}

// ─── Usage ───
BankAccount acc = new BankAccount("Alice", 1000);
acc.deposit(500);
acc.withdraw(200);
acc.printStatement();
// acc.balance = 5000;  ← COMPILE ERROR — it's private!`} />
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, margin:'16px 0'}}>
              {[
                {icon:'🔒', title:'private', desc:'Only accessible within this class', color:'var(--red)'},
                {icon:'🌐', title:'public', desc:'Accessible from anywhere', color:'var(--green)'},
                {icon:'🏠', title:'protected', desc:'Accessible within package and subclasses', color:'var(--blue)'},
                {icon:'📦', title:'(default)', desc:'Package-private — accessible within same package', color:'var(--text-dim)'},
              ].map((a,i)=>(
                <div key={i} style={{background:'var(--surface)', padding:'13px 15px', borderRadius:10, border:`1px solid var(--border)`}}>
                  <div style={{fontWeight:700, color:a.color, marginBottom:4}}>{a.icon} {a.title}</div>
                  <div style={{fontSize:13, color:'var(--text-dim)'}}>{a.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )
      }
    ],
    quiz: [
      { q: 'What does the "this" keyword refer to inside a constructor?', opts: ['The class definition','The current object being created','The parent class','The main method'], ans: 1, explain: '`this` refers to the current instance of the class. In a constructor, `this.name = name` distinguishes the instance field (this.name) from the parameter (name).' },
      { q: 'What access modifier makes a field only accessible within its own class?', opts: ['public', 'protected', 'private', 'default (no modifier)'], ans: 2, explain: 'private restricts access to within the same class. Other classes cannot read or modify the field directly — they must use public getter/setter methods.' },
      { q: 'What is constructor overloading?', opts: ['Having two classes with the same name','Having multiple constructors with different parameter lists','Calling a constructor twice','Inheriting a constructor from a parent'], ans: 1, explain: 'Constructor overloading means defining multiple constructors with different parameters. Java picks the right one based on the arguments you pass to new.' },
      { q: 'Which code correctly creates a Dog object with name="Max"?', opts: ['Dog d = Dog("Max");','Dog d = new Dog("Max");','new Dog d = ("Max");','Dog("Max") d;'], ans: 1, explain: 'You create objects with the `new` keyword followed by the class name and constructor arguments: new Dog("Max"). Java allocates memory on the Heap and calls the constructor.' },
      { q: 'Why is encapsulation (private fields + getters/setters) important?', opts: ['It makes code run faster','It allows validation and controlled access — preventing invalid state','It is required for compilation','It reduces the number of lines needed'], ans: 1, explain: 'Encapsulation protects object state. A setter can reject invalid values (e.g., negative balance). This keeps objects in a valid state at all times and is one of OOP\'s four pillars.' },
    ],
    challenges: ['Build a Student class with name, grades ArrayList, and methods: addGrade(), getAverage(), getLetterGrade(), printReport()','Create a Library class with ArrayList<Book> (Book has title, author, isCheckedOut) and methods: add, checkOut, returnBook, listAvailable','Write a Car class with make, model, year, fuelLevel (0.0–1.0). Add drive(km) that reduces fuel and refuel(). Throw IllegalStateException if driving with no fuel']
  },
  {
    id: 5, icon: '🧬', title: 'Inheritance & Polymorphism',
    tag: 'intermediate', tagLabel: 'Intermediate',
    subtitle: 'extends, @Override, abstract classes, interfaces & IS-A relationships',
    sections: [
      {
        id: 'inheritance', label: 'Inheritance', content: () => (
          <div>
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First: The IS-A Test</div>
              <p style={{fontSize:14, color:'var(--text-dim)', marginBottom:10}}>
                Before using inheritance, ask: does the relationship pass the IS-A test?
              </p>
              <div className="diagram-box" style={{margin:0}}>
                <div><span className="gl">✅ Dog IS-A Animal</span>      → <span className="hl">class Dog extends Animal</span>  ← correct</div>
                <div><span className="gl">✅ Circle IS-A Shape</span>     → <span className="hl">class Circle extends Shape</span> ← correct</div>
                <div style={{marginTop:6}}><span className="code-comment">❌ Tub IS-A Bathroom</span>  → should be HAS-A (tub inside bathroom)</div>
              </div>
            </div>
            <CodeBlock code={`// Parent (superclass)
public class Animal {
    String name;
    int    age;

    public Animal(String name, int age) {
        this.name = name;
        this.age  = age;
    }

    public void eat() {
        System.out.println(name + " is eating.");
    }

    public void describe() {
        System.out.println(name + ", age " + age);
    }
}

// Child (subclass) — inherits all non-private members of Animal
public class Dog extends Animal {
    String breed;

    public Dog(String name, int age, String breed) {
        super(name, age);   // MUST call parent constructor first!
        this.breed = breed;
    }

    // New behavior specific to Dog
    public void fetch() {
        System.out.println(name + " fetches the ball!");
    }

    // Override parent method
    @Override
    public void describe() {
        super.describe();   // call parent version first
        System.out.println("Breed: " + breed);
    }
}

// ─── Usage ───
Dog d = new Dog("Rex", 3, "Labrador");
d.eat();       // inherited from Animal — Rex is eating.
d.fetch();     // Dog-specific — Rex fetches the ball!
d.describe();  // overridden — prints both lines`} />
          </div>
        )
      },
      {
        id: 'polymorphism', label: 'Polymorphism & Abstract', content: () => (
          <div>
            <p style={{color:'var(--text-dim)', marginBottom:16}}>
              <strong style={{color:'var(--text)'}}>Polymorphism</strong> means "many forms." A reference of type Animal can hold a Dog object. 
              When you call a method, Java uses the <em>actual object type</em> to decide which version to call — at runtime.
            </p>
            <CodeBlock code={`// Abstract class — cannot be instantiated directly
public abstract class Shape {
    String color;

    public Shape(String color) { this.color = color; }

    // Abstract methods MUST be implemented by subclasses
    public abstract double area();
    public abstract double perimeter();

    // Concrete method — inherited as-is
    public void printInfo() {
        System.out.printf("%s | Area: %.2f | Perimeter: %.2f%n",
            getClass().getSimpleName(), area(), perimeter());
    }
}

public class Circle extends Shape {
    double radius;
    public Circle(String color, double radius) {
        super(color);
        this.radius = radius;
    }
    @Override public double area()      { return Math.PI * radius * radius; }
    @Override public double perimeter() { return 2 * Math.PI * radius; }
}

public class Rectangle extends Shape {
    double width, height;
    public Rectangle(String c, double w, double h) { super(c); width=w; height=h; }
    @Override public double area()      { return width * height; }
    @Override public double perimeter() { return 2 * (width + height); }
}

// ─── Polymorphism in action ───
Shape[] shapes = {
    new Circle("Red", 5),
    new Rectangle("Blue", 4, 6),
    new Circle("Green", 3)
};

for (Shape s : shapes) {
    s.printInfo();   // calls the RIGHT area() for each shape!
}`} />
            <CodeBlock code={`// Interface — a contract of capabilities
public interface Flyable {
    void fly();                       // implicitly public abstract
    default void land() {             // default method (Java 8+)
        System.out.println("Landing...");
    }
}

public interface Swimmable {
    void swim();
}

// A class can implement MULTIPLE interfaces
public class Duck extends Animal implements Flyable, Swimmable {
    public Duck(String name) { super(name, 1); }

    @Override public void fly()  { System.out.println(name + " flies!"); }
    @Override public void swim() { System.out.println(name + " swims!"); }
}

// Interface reference — polymorphism again
Flyable f = new Duck("Donald");
f.fly();   // Duck's version — Donald flies!`} />
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:8}}>🧠 Abstract Class vs Interface</div>
              <table style={{width:'100%', fontSize:13, borderCollapse:'collapse'}}>
                <thead><tr>
                  <th style={{color:'var(--text-dim)', padding:'6px 10px', textAlign:'left', borderBottom:'1px solid var(--border)'}}>Feature</th>
                  <th style={{color:'var(--orange)', padding:'6px 10px', textAlign:'left', borderBottom:'1px solid var(--border)'}}>Abstract Class</th>
                  <th style={{color:'var(--blue)', padding:'6px 10px', textAlign:'left', borderBottom:'1px solid var(--border)'}}>Interface</th>
                </tr></thead>
                <tbody>{[
                  ['Can have state (fields)', '✅ Yes', '❌ No (only constants)'],
                  ['Can have constructors', '✅ Yes', '❌ No'],
                  ['Multiple inheritance', '❌ One parent class', '✅ Many interfaces'],
                  ['Methods', '✅ Abstract + concrete', '✅ Abstract + default'],
                  ['Use when...', 'Shared code + IS-A', 'CAN-DO capability'],
                ].map(([f,a,b],i)=>(
                  <tr key={i} style={{background: i%2===0?'var(--surface)':'transparent'}}>
                    <td style={{padding:'8px 10px', color:'var(--text-dim)', borderBottom:'1px solid var(--border)'}}>{f}</td>
                    <td style={{padding:'8px 10px', color:'var(--text)', borderBottom:'1px solid var(--border)'}}>{a}</td>
                    <td style={{padding:'8px 10px', color:'var(--text)', borderBottom:'1px solid var(--border)'}}>{b}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )
      }
    ],
    quiz: [
      { q: 'What keyword is used to call a parent class constructor from a child class?', opts: ['parent()', 'base()', 'super()', 'extends()'], ans: 2, explain: 'super() calls the parent class constructor. It MUST be the first statement in the child constructor. super.methodName() calls a parent method.' },
      { q: 'What does @Override do?', opts: ['Required to make overriding work','Tells the compiler to verify this method actually overrides a parent method (catches typos)','Prevents the method from being overridden further','Makes the method run faster'], ans: 1, explain: '@Override is optional but highly recommended. If you add @Override and you\'ve misspelled the method name (not actually overriding), the compiler will give an error — protecting you from silent bugs.' },
      { q: 'An Animal reference holds a Dog object. You call animal.speak(). Which speak() runs?', opts: ["Animal's speak()","Dog's speak() if it overrides it",'Compile error — Animal can\'t hold Dog','Whichever method was defined first'], ans: 1, explain: 'This is runtime polymorphism (dynamic dispatch). Java looks at the actual object type (Dog) at runtime and calls Dog\'s version of the method, even though the reference type is Animal.' },
      { q: 'What is an abstract method?', opts: ['A method with no parameters','A method declared in a class but not implemented (no body)','A private method','A static method'], ans: 1, explain: 'An abstract method has a signature but no body: public abstract double area(); The subclass MUST provide the implementation. This enforces a contract — every Shape must know how to calculate its area.' },
      { q: 'A class can extend __ class(es) and implement __ interface(s).', opts: ['many / one', 'one / one', 'one / many', 'many / many'], ans: 2, explain: 'Java has single inheritance for classes (extends one parent) but allows implementing multiple interfaces. This is intentional — multiple class inheritance causes the "Diamond Problem".' },
    ],
    challenges: ['Create Shape hierarchy: abstract Shape with area()/perimeter(), then Circle, Rectangle, Triangle. Loop through Shape[] and print each shape\'s info','Add Comparable<Dog> to your Dog class, implement compareTo() by age, then sort a Dog[] using Arrays.sort','Design a Vehicle → Car/Truck/Motorcycle hierarchy with a Chargeable interface for electric variants']
  },
  {
    id: 6, icon: '🛡️', title: 'Methods & Exceptions',
    tag: 'intermediate', tagLabel: 'Intermediate',
    subtitle: 'Method design, overloading, recursion, try/catch, custom exceptions',
    sections: [
      {
        id: 'methods', label: 'Methods in Depth', content: () => (
          <div>
            <CodeBlock code={`public class MathUtils {

    // Basic static method
    public static int add(int a, int b) { return a + b; }

    // Overloading — same name, different parameters
    public static double add(double a, double b) { return a + b; }
    public static int add(int a, int b, int c)   { return a + b + c; }

    // Varargs — variable number of arguments
    public static int sum(int... nums) {
        int total = 0;
        for (int n : nums) total += n;
        return total;
    }

    // Recursion — a method that calls itself
    public static long factorial(int n) {
        if (n <= 1) return 1;          // base case — MUST have one!
        return n * factorial(n - 1);   // recursive case
    }

    // Fibonacci (classic recursion — inefficient but illustrative)
    public static int fib(int n) {
        if (n <= 1) return n;
        return fib(n-1) + fib(n-2);
    }
}

// ─── Using them ───
System.out.println(MathUtils.add(3, 4));        // 7  (int version)
System.out.println(MathUtils.add(3.0, 4.0));    // 7.0 (double version)
System.out.println(MathUtils.sum(1,2,3,4,5));   // 15
System.out.println(MathUtils.factorial(5));      // 120
System.out.println(MathUtils.fib(10));           // 55`} />
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First: Pass by Value</div>
              <p style={{fontSize:14, color:'var(--text-dim)'}}>
                Java always passes <strong style={{color:'var(--orange)'}}>a copy</strong> to methods. For primitives, changing the copy doesn't affect the original. 
                For objects, you pass a copy of the <em>reference</em> — so you CAN modify the object's state, but you can't make the caller's variable point to a different object.
              </p>
              <CodeBlock code={`void doubleIt(int x) { x = x * 2; }   // won't change caller's variable
void addName(ArrayList<String> list) { list.add("Bob"); }  // WILL modify the list

int n = 5;
doubleIt(n);         // n is still 5

ArrayList<String> names = new ArrayList<>();
addName(names);      // names now contains ["Bob"]`} />
            </div>
          </div>
        )
      },
      {
        id: 'exceptions', label: 'Exception Handling', content: () => (
          <div>
            <div className="hf-card">
              <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Head First: Exception Hierarchy</div>
              <div className="diagram-box" style={{margin:'8px 0'}}>
                <div>                    <span className="pl">Throwable</span></div>
                <div>               ┌─────────────────┐</div>
                <div>           <span className="hl">Error</span>             <span className="bl">Exception</span></div>
                <div>        (JVM crash)      ┌──────────────────┐</div>
                <div>                   <span className="gl">RuntimeException</span>    <span className="code-str">Checked Exceptions</span></div>
                <div>                 (unchecked)          (must handle!)</div>
                <div>                 NullPointer           IOException</div>
                <div>                 ArrayIndex            SQLException</div>
                <div>                 ClassCast             FileNotFound</div>
              </div>
            </div>
            <CodeBlock code={`// Basic try/catch/finally
public static double safeDivide(int a, int b) {
    try {
        return a / b;                    // might throw ArithmeticException
    } catch (ArithmeticException e) {
        System.out.println("Error: " + e.getMessage());
        return 0;
    } finally {
        System.out.println("Finally always runs!");  // cleanup here
    }
}

// Catching multiple exception types
try {
    int[] arr = {1, 2, 3};
    String s = null;
    System.out.println(arr[5]);   // ArrayIndexOutOfBoundsException
    System.out.println(s.length()); // NullPointerException
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("Bad index: " + e.getMessage());
} catch (NullPointerException e) {
    System.out.println("Null ref: " + e.getMessage());
} catch (Exception e) {
    System.out.println("Generic: " + e.getMessage());  // catchall last
}

// try-with-resources (Java 7+) — auto-closes resources
try (Scanner sc = new Scanner(System.in)) {
    String input = sc.nextLine();
}  // sc.close() called automatically!`} />
            <CodeBlock code={`// Custom Exception
public class InsufficientFundsException extends RuntimeException {
    private double amount;

    public InsufficientFundsException(double amount) {
        super("Insufficient funds. Short by: $" + amount);
        this.amount = amount;
    }

    public double getShortfall() { return amount; }
}

// Throwing and catching it
public void withdraw(double amount) {
    if (amount > balance) {
        throw new InsufficientFundsException(amount - balance);
    }
    balance -= amount;
}

// In calling code
try {
    account.withdraw(5000);
} catch (InsufficientFundsException e) {
    System.out.println(e.getMessage());
    System.out.printf("You need $%.2f more%n", e.getShortfall());
}`} />
          </div>
        )
      }
    ],
    quiz: [
      { q: 'What is method overloading?', opts: ['Calling a method too many times','Having multiple methods with the same name but different parameters','A child class replacing a parent method','Using @Override annotation'], ans: 1, explain: 'Overloading = same method name, different parameter list (number, type, or order of params). Java picks the right version based on arguments. This is a compile-time decision.' },
      { q: 'A recursive method MUST have...', opts: ['A return type of void','A base case that stops the recursion','Only one recursive call','Static keyword'], ans: 1, explain: 'Without a base case, recursion never stops → StackOverflowError. The base case is the condition under which the method returns without calling itself again.' },
      { q: 'The finally block in try/catch/finally...', opts: ['Only runs if an exception is thrown','Only runs if no exception is thrown','Always runs, whether or not an exception occurred','Runs only on successful return'], ans: 2, explain: 'finally always executes, making it ideal for cleanup (closing files, database connections, etc.) that must happen regardless of success or failure.' },
      { q: 'What is a checked exception?', opts: ['An exception you must explicitly handle with try/catch or declare with throws','Any exception that extends RuntimeException','An exception that is checked at runtime','A custom exception you write yourself'], ans: 0, explain: 'Checked exceptions (like IOException) must be handled or declared. The compiler forces you to deal with them. RuntimeExceptions (like NullPointerException) are unchecked — handling is optional.' },
      { q: 'You call a method that declares: public void read() throws IOException. What must you do?', opts: ['Nothing — Java handles IOExceptions automatically','Wrap the call in try/catch OR declare throws IOException in your method','Use the throws keyword before calling it','Add @SuppressWarnings'], ans: 1, explain: 'For checked exceptions, you must either catch them with try/catch OR propagate them by adding throws IOException to your own method signature. The compiler enforces this.' },
    ],
    challenges: ['Write a recursive power(base, exp) method and compare output with Math.pow() for the same inputs','Build a safe input utility class: safeParseInt(String), safeDivide(int,int), safeArrayGet(int[],int) — all with proper exception handling','Create a custom exception hierarchy: AppException → DatabaseException, NetworkException, ValidationException — use them in a fake "user registration" method']
  }
];

// ─── Main Component ───────────────────────────────────
export default function JavaCourse() {
  const [activeModule, setActiveModule] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [quizStates, setQuizStates] = useState({});
  const [completedModules, setCompletedModules] = useState(new Set());
  const [challengeDone, setChallengeDone] = useState({});
  const [view, setView] = useState('content'); // 'content' | 'quiz' | 'challenges'
  const [showComplete, setShowComplete] = useState(null);
  const contentRef = useRef(null);

  const mod = MODULES[activeModule];
  const quizKey = `m${activeModule}`;
  const qState = quizStates[quizKey] || {};
  const totalQ = mod.quiz.length;
  const answeredQ = Object.keys(qState).length;
  const correctQ = Object.values(qState).filter(v=>v.correct).length;
  const quizDone = answeredQ === totalQ;

  const totalProgress = Math.round((completedModules.size / MODULES.length) * 100);

  function answerQuiz(qi, optIdx) {
    if (qState[qi]) return; // already answered
    const correct = optIdx === mod.quiz[qi].ans;
    setQuizStates(prev => ({
      ...prev,
      [quizKey]: { ...prev[quizKey], [qi]: { selected: optIdx, correct } }
    }));
    // Check if quiz now complete
    const newAnswered = Object.keys(qState).length + 1;
    if (newAnswered === totalQ && !completedModules.has(activeModule)) {
      setTimeout(() => {
        setCompletedModules(prev => new Set([...prev, activeModule]));
        setShowComplete(activeModule);
        setTimeout(() => setShowComplete(null), 3000);
      }, 800);
    }
  }

  function toggleChallenge(mi, ci) {
    const k = `${mi}-${ci}`;
    setChallengeDone(prev => ({ ...prev, [k]: !prev[k] }));
  }

  function switchModule(idx) {
    setActiveModule(idx);
    setActiveSection(0);
    setView('content');
    contentRef.current?.scrollTo(0, 0);
  }

  const sectionContent = mod.sections[activeSection]?.content;

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: STYLES}} />
      <div style={{display:'flex', height:'100vh', overflow:'hidden', background:'var(--bg)'}}>

        {/* ── Sidebar ─────────────────────────────────── */}
        <div style={{width:240, borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', flexShrink:0}}>
          {/* Logo */}
          <div style={{padding:'20px 18px 14px', borderBottom:'1px solid var(--border)'}}>
            <div style={{fontFamily:'Syne', fontWeight:800, fontSize:18, color:'var(--text)'}}>
              ☕ <span style={{color:'var(--orange)'}}>Java</span>Course
            </div>
            <div style={{fontSize:11, color:'var(--text-faint)', marginTop:4}}>Based on Head First Java + TYJ21D</div>
            <div style={{marginTop:12}}>
              <div style={{display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--text-dim)', marginBottom:5}}>
                <span>Progress</span><span style={{color:'var(--orange)'}}>{totalProgress}%</span>
              </div>
              <div style={{background:'var(--surface2)', borderRadius:4, height:6, overflow:'hidden'}}>
                <div className="prog-fill" style={{width:`${totalProgress}%`}} />
              </div>
            </div>
          </div>

          {/* Module list */}
          <div className="scrollbar" style={{flex:1, overflowY:'auto', padding:'10px 10px'}}>
            {MODULES.map((m, i) => {
              const done = completedModules.has(i);
              const active = activeModule === i;
              return (
                <button key={i} className={`nav-btn ${active?'active':done?'done':''}`}
                  onClick={() => switchModule(i)}>
                  <span style={{fontSize:16}}>{m.icon}</span>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600, fontSize:13}}>{m.title}</div>
                    <div style={{fontSize:10, opacity:0.7, marginTop:1}}>{m.subtitle.split('—')[0].trim()}</div>
                  </div>
                  {done && <span style={{fontSize:12}}>✓</span>}
                </button>
              );
            })}
          </div>

          {/* Stats */}
          <div style={{padding:'14px 16px', borderTop:'1px solid var(--border)', fontSize:12, color:'var(--text-faint)'}}>
            <div style={{display:'flex', justifyContent:'space-between', marginBottom:4}}>
              <span>Modules done</span><span style={{color:'var(--green)'}}>{completedModules.size} / {MODULES.length}</span>
            </div>
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <span>Challenges</span>
              <span style={{color:'var(--blue)'}}>
                {Object.values(challengeDone).filter(Boolean).length} / {MODULES.reduce((a,m)=>a+m.challenges.length,0)}
              </span>
            </div>
          </div>
        </div>

        {/* ── Main Content ─────────────────────────────── */}
        <div className="scrollbar" ref={contentRef} style={{flex:1, overflowY:'auto'}}>

          {/* Header */}
          <div style={{padding:'22px 32px 0', borderBottom:'1px solid var(--border)', position:'sticky', top:0, background:'var(--bg)', zIndex:10}}>
            <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:14}}>
              <div>
                <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:6}}>
                  <span style={{fontSize:26}}>{mod.icon}</span>
                  <h1 style={{fontSize:24, fontWeight:800, color:'var(--text)'}}>{mod.title}</h1>
                  <span className={`tag tag-${mod.tag}`}>{mod.tagLabel}</span>
                </div>
                <p style={{fontSize:13, color:'var(--text-dim)', maxWidth:500}}>{mod.subtitle}</p>
              </div>
              {completedModules.has(activeModule) && (
                <div style={{background:'rgba(52,211,153,0.12)', border:'1px solid rgba(52,211,153,0.3)',
                  borderRadius:10, padding:'8px 14px', fontSize:12, color:'var(--green)', fontWeight:700}}>
                  ✓ Completed
                </div>
              )}
            </div>
            {/* Nav tabs */}
            <div style={{display:'flex', gap:6, paddingBottom:1}}>
              {['content','quiz','challenges'].map(v => (
                <button key={v} className={`tab ${view===v?'active':''}`} onClick={() => setView(v)}>
                  {v === 'content' ? '📖 Lessons' : v === 'quiz' ? `📝 Quiz ${quizDone?`(${correctQ}/${totalQ})`:''}` : `🛠 Projects`}
                </button>
              ))}
            </div>
          </div>

          {/* Content area */}
          <div style={{padding:'28px 32px', maxWidth:820, minHeight:'calc(100vh - 120px)'}}>

            {/* ── LESSONS VIEW ── */}
            {view === 'content' && (
              <div className="fade-up">
                {/* Section tabs */}
                <div style={{display:'flex', gap:8, marginBottom:24, flexWrap:'wrap'}}>
                  {mod.sections.map((s, si) => (
                    <button key={si}
                      onClick={() => { setActiveSection(si); contentRef.current?.scrollTo(0,0); }}
                      style={{
                        padding:'7px 16px', borderRadius:8, border:'1.5px solid',
                        borderColor: activeSection===si ? 'var(--orange)' : 'var(--border)',
                        background: activeSection===si ? 'var(--orange-glow)' : 'var(--surface)',
                        color: activeSection===si ? 'var(--orange)' : 'var(--text-dim)',
                        cursor:'pointer', fontSize:13, fontWeight:500, transition:'all 0.2s'
                      }}>
                      {s.label}
                    </button>
                  ))}
                </div>

                {/* Section content */}
                <div key={`${activeModule}-${activeSection}`} className="fade-up">
                  <div className="section-title">{mod.sections[activeSection]?.label}</div>
                  {sectionContent && sectionContent()}
                </div>

                {/* Navigation */}
                <div style={{display:'flex', justifyContent:'space-between', marginTop:36, paddingTop:20, borderTop:'1px solid var(--border)'}}>
                  <button className="ghost-btn" disabled={activeSection === 0}
                    style={{opacity: activeSection===0?0.3:1}}
                    onClick={() => setActiveSection(s => s-1)}>
                    ← Previous Section
                  </button>
                  {activeSection < mod.sections.length - 1 ? (
                    <button className="primary-btn" onClick={() => { setActiveSection(s=>s+1); contentRef.current?.scrollTo(0,100); }}>
                      Next Section →
                    </button>
                  ) : (
                    <button className="primary-btn" onClick={() => setView('quiz')}>
                      Take the Quiz →
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ── QUIZ VIEW ── */}
            {view === 'quiz' && (
              <div className="fade-up">
                <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24}}>
                  <div>
                    <h2 style={{fontFamily:'Syne', fontSize:20, marginBottom:4}}>Module Quiz</h2>
                    <p style={{color:'var(--text-dim)', fontSize:13}}>Answer all {totalQ} questions to complete the module</p>
                  </div>
                  {quizDone && (
                    <div className="score-badge">
                      {correctQ === totalQ ? '🎉' : correctQ >= totalQ*0.7 ? '✅' : '📚'}
                      {correctQ}/{totalQ} correct
                    </div>
                  )}
                </div>

                {showComplete === activeModule && (
                  <div className="complete-banner" style={{marginBottom:24}}>
                    <div style={{fontSize:28, marginBottom:8}}>🎉</div>
                    <div style={{fontFamily:'Syne', fontWeight:800, fontSize:18, color:'var(--green)'}}>Module Complete!</div>
                    <div style={{color:'var(--text-dim)', fontSize:13, marginTop:6}}>Great work! Move to the next module or practice the projects.</div>
                  </div>
                )}

                {mod.quiz.map((q, qi) => {
                  const ans = qState[qi];
                  return (
                    <div key={qi} style={{marginBottom:28, padding:'20px', background:'var(--surface)', borderRadius:14, border:'1px solid var(--border)'}}>
                      <div style={{display:'flex', gap:10, marginBottom:14}}>
                        <div style={{width:26, height:26, minWidth:26, background:'var(--orange)', borderRadius:8,
                          display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, color:'#000'}}>
                          {qi+1}
                        </div>
                        <div style={{fontWeight:600, fontSize:15, lineHeight:1.5}}>{q.q}</div>
                      </div>

                      {q.opts.map((opt, oi) => {
                        let cls = 'quiz-opt';
                        if (ans) {
                          cls += ' locked';
                          if (oi === q.ans) cls += ' correct';
                          else if (oi === ans.selected && !ans.correct) cls += ' wrong';
                        } else if (false) { cls += ' selected'; }
                        return (
                          <div key={oi} className={cls} onClick={() => answerQuiz(qi, oi)}>
                            <div style={{width:22, height:22, minWidth:22, borderRadius:'50%', border:'2px solid',
                              borderColor: ans ? (oi===q.ans?'var(--green)':oi===ans?.selected?'var(--red)':'var(--border)') : 'var(--border2)',
                              display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, marginTop:1,
                              background: ans && oi===q.ans ? 'var(--green)' : ans && oi===ans?.selected && !ans.correct ? 'var(--red)' : 'transparent',
                              color: ans && (oi===q.ans || (oi===ans?.selected && !ans.correct)) ? '#fff' : 'var(--text-dim)'
                            }}>
                              {ans && oi===q.ans ? '✓' : ans && oi===ans?.selected && !ans.correct ? '✗' : String.fromCharCode(65+oi)}
                            </div>
                            <span style={{color: ans ? (oi===q.ans?'var(--green)':oi===ans?.selected?'var(--red)':'var(--text-dim)') : 'var(--text)'}}>
                              {opt}
                            </span>
                          </div>
                        );
                      })}

                      {ans && (
                        <div style={{marginTop:12, padding:'12px 14px', background:'var(--surface2)', borderRadius:8,
                          fontSize:13, color:'var(--text-dim)', borderLeft:`3px solid ${ans.correct?'var(--green)':'var(--red)'}`}}>
                          <strong style={{color: ans.correct?'var(--green)':'var(--orange)'}}>
                            {ans.correct ? '✓ Correct! ' : '✗ Not quite. '}
                          </strong>
                          {q.explain}
                        </div>
                      )}
                    </div>
                  );
                })}

                {quizDone && (
                  <div style={{textAlign:'center', marginTop:12}}>
                    <button className="primary-btn" onClick={() => setView('challenges')}>
                      Go to Projects →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── CHALLENGES VIEW ── */}
            {view === 'challenges' && (
              <div className="fade-up">
                <h2 style={{fontFamily:'Syne', fontSize:20, marginBottom:4}}>Coding Projects</h2>
                <p style={{color:'var(--text-dim)', fontSize:13, marginBottom:24}}>
                  Apply what you learned. Check off each project when you complete it.
                </p>

                <div className="challenge-box">
                  {mod.challenges.map((c, ci) => {
                    const k = `${activeModule}-${ci}`;
                    const done = !!challengeDone[k];
                    return (
                      <div key={ci} className="challenge-item" onClick={() => toggleChallenge(activeModule, ci)}>
                        <div className={`cb-box ${done?'checked':''}`}>{done?'✓':''}</div>
                        <div style={{flex:1, color: done ? 'var(--text-dim)' : 'var(--text)',
                          textDecoration: done ? 'line-through' : 'none', lineHeight:1.5, fontSize:14}}>
                          {c}
                        </div>
                        {ci === mod.challenges.length - 1 && (
                          <span style={{fontSize:11, color:'var(--orange)', fontWeight:700, marginLeft:8}}>★ HARD</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Tips for the module */}
                <div className="hf-card" style={{marginTop:24}}>
                  <div style={{color:'var(--blue)', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:1, marginBottom:10}}>🧠 Study Tips</div>
                  <div style={{fontSize:14, color:'var(--text-dim)', lineHeight:1.7}}>
                    {[
                      "Type every example by hand — don't paste! Muscle memory matters.",
                      "If stuck, add System.out.println() statements everywhere to trace what's happening.",
                      "Write the code, break it intentionally, then fix it — broken code teaches more than perfect code.",
                      "Once your project works, try to refactor it: can you make it shorter? More readable?",
                    ].map((t,i) => <div key={i} style={{marginBottom:6}}>• {t}</div>)}
                  </div>
                </div>

                {/* Next module */}
                {activeModule < MODULES.length - 1 && (
                  <div style={{marginTop:24, padding:20, background:'var(--surface)', borderRadius:14, border:'1px solid var(--border)',
                    display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                    <div>
                      <div style={{fontSize:11, color:'var(--text-faint)', marginBottom:4}}>NEXT MODULE</div>
                      <div style={{fontWeight:700, fontSize:16}}>
                        {MODULES[activeModule+1].icon} {MODULES[activeModule+1].title}
                      </div>
                      <div style={{fontSize:12, color:'var(--text-dim)', marginTop:3}}>{MODULES[activeModule+1].subtitle}</div>
                    </div>
                    <button className="primary-btn" onClick={() => switchModule(activeModule+1)}>
                      Start →
                    </button>
                  </div>
                )}

                {activeModule === MODULES.length - 1 && (
                  <div className="complete-banner" style={{marginTop:24}}>
                    <div style={{fontSize:36, marginBottom:10}}>🏆</div>
                    <div style={{fontFamily:'Syne', fontWeight:800, fontSize:22, color:'var(--green)', marginBottom:8}}>
                      Course Complete!
                    </div>
                    <p style={{color:'var(--text-dim)', fontSize:14, maxWidth:400, margin:'0 auto'}}>
                      You've covered all the Java basics! Next steps: Java Collections Framework, 
                      Generics, Streams & Lambdas, File I/O, and building your first real project.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
