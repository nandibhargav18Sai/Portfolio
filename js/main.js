/* =========================================================
   MAIN — preloader, navigation, palette, networks, terminal, form
========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  const enterBtn = document.getElementById('preloader-enter');
  let entered = false;

  function dismissPreloader(){
    if (entered) return;
    entered = true;
    preloader.classList.add('hidden');
    if (typeof playHeroIntro === 'function') playHeroIntro();
    setTimeout(() => { preloader.style.display = 'none'; }, 700);
  }

  setTimeout(() => {
    // auto-dismiss shortly after load so users are never forced to wait
    dismissPreloader();
  }, 500);
  if (enterBtn) enterBtn.addEventListener('click', dismissPreloader);
  preloader.addEventListener('click', (e) => { if (e.target === preloader) dismissPreloader(); });

  /* ---------- Nav scroll state ---------- */
  const siteNav = document.getElementById('site-nav');
  const progressBar = document.querySelector('#scroll-progress i');

  function onScroll(){
    const y = window.scrollY;
    siteNav.classList.toggle('scrolled', y > 40);
    const doc = document.documentElement;
    const total = doc.scrollHeight - doc.clientHeight;
    if (progressBar) progressBar.style.width = `${total > 0 ? (y/total)*100 : 0}%`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Section indicator (active state via IntersectionObserver) ---------- */
  const sections = document.querySelectorAll('main .section');
  const indicatorLinks = document.querySelectorAll('#section-indicator a');
  const sceneTint = document.getElementById('scene-tint');
  const sectionAccents = {
    hero: 'rgba(37,99,235,0.14)',
    about: 'rgba(6,182,212,0.14)',
    skills: 'AWS · Python · Linux · Git · FastAPI · Machine Learning · Power BI',
    projects: '3 projects: RootTrace, AI Writing Assistant, Heart Disease Risk Prediction',
    cloud: 'rgba(6,182,212,0.14)',
    certifications: 'rgba(121,85,217,0.14)',
    contact: 'rgba(37,99,235,0.14)'
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        const id = entry.target.id;
        indicatorLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
        document.querySelectorAll('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
        if (sceneTint && sectionAccents[id]){
          sceneTint.style.background = `radial-gradient(ellipse at 50% 0%, ${sectionAccents[id]}, transparent 62%)`;
        }
      }
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  sections.forEach(s => io.observe(s));

  /* ---------- Mobile nav ---------- */
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (navToggle){
    navToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }));
  }

  /* ---------- Command palette (Ctrl/Cmd + K) ---------- */
  const palette = document.getElementById('command-palette');
  const paletteTrigger = document.getElementById('palette-trigger');

  function openPalette(){ palette.classList.add('open'); palette.setAttribute('aria-hidden','false'); setTimeout(() => palette.querySelector('a').focus(), 60); }
  function closePalette(){ palette.classList.remove('open'); palette.setAttribute('aria-hidden','true'); }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'){
      e.preventDefault();
      palette.classList.contains('open') ? closePalette() : openPalette();
    }
    if (e.key === 'Escape'){
      closePalette();
      mobileNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
  if (paletteTrigger) paletteTrigger.addEventListener('click', openPalette);
  palette.addEventListener('click', (e) => { if (e.target === palette) closePalette(); });
  palette.querySelectorAll('.palette-list a').forEach(a => a.addEventListener('click', closePalette));

  /* =========================================================
     SKILLS NETWORK
  ========================================================= */
  const cats = [['compute', 'AWS Compute & Data', 'Amazon EC2|AWS Lambda|Auto Scaling|Amazon S3|Amazon EBS|Amazon DynamoDB', '#142B4A'], ['secure', 'AWS Network & Security', 'Amazon VPC|AWS IAM|Elastic Load Balancing|Amazon CloudWatch|AWS CloudTrail|AWS Config', '#142B4A'], ['auto', 'AWS Automation', 'AWS Systems Manager (SSM)|AWS Step Functions|Amazon EventBridge|Amazon SNS|Amazon SQS', '#142B4A'], ['prog', 'Programming', 'Python|Boto3|C', '#142B4A'], ['os', 'OS & Version Control', 'Linux|Git|GitHub', '#142B4A'], ['web', 'Backend & Web', 'FastAPI|REST APIs|Pydantic|HTML5|CSS3|JavaScript', '#142B4A'], ['ml', 'Machine Learning & AI', 'Machine Learning|Scikit-learn|Pandas|LLM API Integration|Prompt Engineering', '#142B4A'], ['tools', 'Tools', 'Jupyter Notebook|Power BI', '#142B4A']];
  const skillNodes = [], skillEdges = [], groupColor = {};
  cats.forEach(([g, title, list, color], c) => {
    const x = (c % 4) * 225 + 14, y = c < 4 ? 30 : 340;
    groupColor[g] = color;
    skillNodes.push({ id:g, label:title, x, y, group:g });
    list.split('|').forEach((label, i) => {
      skillNodes.push({ id:label, label, x: x + 12 + (i % 2) * 22, y: y + 40 + i * 37, group:g });
      skillEdges.push([g, label]);
    });
  });
  skillEdges.push(['Python','Boto3'],['Python','FastAPI'],['Python','Scikit-learn'],['Boto3','AWS Lambda'],['Amazon CloudWatch','Amazon EventBridge'],['Git','GitHub']);

  function buildSkillsNetwork(){
    const svg = document.getElementById('skills-network');
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    const nodeById = Object.fromEntries(skillNodes.map(n => [n.id, n]));

    const linkGroup = document.createElementNS(ns, 'g');
    const nodeGroup = document.createElementNS(ns, 'g');

    const linkEls = skillEdges.map(([a,b]) => {
      const na = nodeById[a], nb = nodeById[b];
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', na.x); line.setAttribute('y1', na.y);
      line.setAttribute('x2', nb.x); line.setAttribute('y2', nb.y);
      line.classList.add('skill-link');
      line.dataset.a = a; line.dataset.b = b;
      linkGroup.appendChild(line);
      return line;
    });

    const nodeEls = {};
    skillNodes.forEach(n => {
      const g = document.createElementNS(ns, 'g');
      g.classList.add('skill-node');
      g.dataset.id = n.id;

      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', n.x); circle.setAttribute('cy', n.y);
      circle.setAttribute('r', n.id === n.group ? 8 : 5);
      circle.setAttribute('fill', groupColor[n.group]);
      circle.setAttribute('fill-opacity', '0.85');
      g.appendChild(circle);

      const text = document.createElementNS(ns, 'text');
      text.setAttribute('x', n.x + 12);
      text.setAttribute('y', n.y + 4);
      text.textContent = n.label;
      g.appendChild(text);

      nodeGroup.appendChild(g);
      nodeEls[n.id] = g;

      g.addEventListener('mouseenter', () => highlight(n.id));
      g.addEventListener('mouseleave', () => clearHighlight());
      g.addEventListener('focus', () => highlight(n.id));
      g.addEventListener('blur', () => clearHighlight());
    });

    svg.appendChild(linkGroup);
    svg.appendChild(nodeGroup);

    const adjacency = {};
    skillEdges.forEach(([a,b]) => {
      (adjacency[a] = adjacency[a] || new Set()).add(b);
      (adjacency[b] = adjacency[b] || new Set()).add(a);
    });

    function highlight(id){
      const related = adjacency[id] || new Set();
      Object.entries(nodeEls).forEach(([nid, el]) => {
        const isRelated = nid === id || related.has(nid);
        el.classList.toggle('active', nid === id || related.has(nid));
        el.classList.toggle('dim', !isRelated);
      });
      linkEls.forEach(line => {
        const involved = line.dataset.a === id || line.dataset.b === id;
        line.classList.toggle('active', involved);
        line.classList.toggle('dim', !involved);
      });
    }
    function clearHighlight(){
      Object.values(nodeEls).forEach(el => { el.classList.remove('active','dim'); });
      linkEls.forEach(line => line.classList.remove('active','dim'));
    }
  }
  buildSkillsNetwork();

  const legend = document.getElementById('skills-legend');
  if (legend){
    legend.innerHTML = ['<div class="legend-group"><h4>AWS Compute, Storage & Database</h4><p>Amazon EC2, AWS Lambda, Auto Scaling, Amazon S3, Amazon EBS, Amazon DynamoDB</p></div>', '<div class="legend-group"><h4>AWS Networking, Security & Monitoring</h4><p>Amazon VPC, AWS IAM, Elastic Load Balancing, Amazon CloudWatch, AWS CloudTrail, AWS Config</p></div>', '<div class="legend-group"><h4>AWS Automation & Integration</h4><p>AWS Systems Manager (SSM), AWS Step Functions, Amazon EventBridge, Amazon SNS, Amazon SQS</p></div>', '<div class="legend-group"><h4>Programming & Automation</h4><p>Python, Boto3, C</p></div>', '<div class="legend-group"><h4>Operating Systems & Version Control</h4><p>Linux, Git, GitHub</p></div>', '<div class="legend-group"><h4>Backend & Web Development</h4><p>FastAPI, REST APIs, Pydantic, HTML5, CSS3, JavaScript</p></div>', '<div class="legend-group"><h4>Machine Learning & AI</h4><p>Machine Learning, Scikit-learn, Pandas, LLM API Integration, Prompt Engineering</p></div>', '<div class="legend-group"><h4>Tools</h4><p>Jupyter Notebook, Power BI</p></div>'].join('');
  }

  /* =========================================================
     CLOUD LEARNING DIAGRAM
  ========================================================= */
  function buildCloudNetwork(){
    const svg = document.getElementById('cloud-network');
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';

    const center = { x:350, y:110, label:'AWS' };
    const awsLeaves = ['EC2','Lambda','S3','IAM','VPC','CloudWatch','CloudTrail'];
    const netCenter = { x:350, y:430, label:'Automation' };
    const netLeaves = ['SSM','Step Functions','EventBridge','SNS','SQS'];

    function radialLeaves(cx, cy, leaves, radius, startAngle, endAngle){
      return leaves.map((label, i) => {
        const t = leaves.length === 1 ? 0.5 : i/(leaves.length-1);
        const angle = startAngle + (endAngle-startAngle) * t;
        return { label, x: cx + Math.cos(angle)*radius, y: cy + Math.sin(angle)*radius };
      });
    }

    const awsPoints = radialLeaves(center.x, center.y, awsLeaves, 165, Math.PI*0.05, Math.PI*0.95);
    const netPoints = radialLeaves(netCenter.x, netCenter.y, netLeaves, 150, Math.PI*1.05, Math.PI*1.95);

    function drawTree(centerNode, points, color){
      points.forEach(p => {
        const line = document.createElementNS(ns,'line');
        line.setAttribute('x1', centerNode.x); line.setAttribute('y1', centerNode.y);
        line.setAttribute('x2', p.x); line.setAttribute('y2', p.y);
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-opacity', '0.28');
        line.setAttribute('stroke-width', '1');
        svg.appendChild(line);
      });
      [centerNode, ...points].forEach((p, i) => {
        const isCenter = i === 0;
        const circle = document.createElementNS(ns,'circle');
        circle.setAttribute('cx', p.x); circle.setAttribute('cy', p.y);
        circle.setAttribute('r', isCenter ? 9 : 5);
        circle.setAttribute('fill', color);
        circle.setAttribute('fill-opacity', isCenter ? '0.95' : '0.8');
        svg.appendChild(circle);

        const text = document.createElementNS(ns,'text');
        text.setAttribute('x', p.x);
        text.setAttribute('y', isCenter ? p.y - 18 : p.y + (p.y > centerNode.y ? 20 : -12));
        text.setAttribute('text-anchor','middle');
        text.setAttribute('font-family','JetBrains Mono, monospace');
        text.setAttribute('font-size', isCenter ? '15' : '11');
        text.setAttribute('fill', isCenter ? '#171717' : '#666666');
        text.textContent = p.label;
        svg.appendChild(text);
      });
    }

    drawTree(center, awsPoints, '#142B4A');
    drawTree(netCenter, netPoints, '#142B4A');

    // faint connector between the two systems
    const bridge = document.createElementNS(ns,'line');
    bridge.setAttribute('x1', center.x); bridge.setAttribute('y1', center.y+20);
    bridge.setAttribute('x2', netCenter.x); bridge.setAttribute('y2', netCenter.y-20);
    bridge.setAttribute('stroke', '#142B4A');
    bridge.setAttribute('stroke-dasharray', '2 6');
    bridge.setAttribute('stroke-opacity', '0.3');
    svg.appendChild(bridge);
  }
  buildCloudNetwork();

  document.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => window.ScrollTrigger && ScrollTrigger.refresh()));

  /* =========================================================
     TERMINAL
  ========================================================= */
  const terminal = document.getElementById('terminal');
  const terminalBody = document.getElementById('terminal-body');
  const termInput = document.getElementById('term-input');

  if (terminal && termInput){
    const GH = 'https://github.com/nandibhargav18Sai';
    const commands = {
      help: `help - list commands
whoami - who I am
about - short introduction
focus - main areas
skills - skills by group
aws - AWS services by purpose
projects - my three projects
roottrace - AWS incident recovery engine
ai-assistant - AI writing assistant
heart-disease - risk prediction system
education - studies and scores
experience - internships
certifications - courses and badges
resume - download my resume
github - GitHub profile
linkedin - LinkedIn profile
email - email address
contact - email, GitHub, LinkedIn
clear - clear the screen`,
      whoami: 'Bhargav | B.Tech CSE (2027) | Aspiring Cloud & Software Engineer.',
      about: 'I am a B.Tech CSE student interested in AWS Cloud, Python and backend development.\nI am seeking an entry-level role in AWS Cloud Support or Cloud Operations.\nI like building practical projects, such as tools that monitor, diagnose and recover cloud applications.',
      focus: 'AWS Cloud | Python | Backend Development',
      skills: `Programming: Python, Boto3, C
AWS & Cloud: EC2, Lambda, S3, EBS, DynamoDB, Auto Scaling, VPC, IAM, ELB, CloudWatch, CloudTrail, Config, SSM, Step Functions, EventBridge, SNS, SQS
Backend Development: FastAPI, REST APIs, Pydantic, HTML5, CSS3, JavaScript
DevOps & Tools: Linux, Git, GitHub, Jupyter Notebook, Power BI
AI & Machine Learning: Machine Learning, Scikit-learn, Pandas, LLM API Integration, Prompt Engineering`,
      aws: `Compute: EC2, Lambda, Auto Scaling
Storage & data: S3, EBS, DynamoDB
Networking & access: VPC, ELB, IAM
Monitoring & audit: CloudWatch, CloudTrail, Config
Automation & messaging: SSM, Step Functions, EventBridge, SNS, SQS
Badge: AWS Cloud Quest: Cloud Practitioner`,
      projects: `1. RootTrace
2. AI Writing Assistant
3. Heart Disease Risk Prediction
Type roottrace, ai-assistant or heart-disease to learn more.`,
      roottrace: `An event-driven AWS system that detects application failures, finds probable causes and performs controlled recovery.
Workflow: Detect → Investigate → Diagnose → Safety Decision → Recover → Verify → Report
Tech: Python, EC2, Lambda, Step Functions, CloudWatch, EventBridge, DynamoDB, SSM, SNS
GitHub: ${GH}/RootTrace`,
      'ai-assistant': `A full-stack assistant that generates, improves and manages educational and professional content using an LLM.
Features: six content types; grammar correction, rewriting, summarization and expansion; topic filtering; save to Notion.
Tech: Python, FastAPI, Groq API, Notion API, JavaScript
GitHub: ${GH}/AI-Writing-Assistant`,
      'heart-disease': `A machine learning system that predicts heart disease risk from health-related inputs.
Workflow: De-duplicate data → Train → Compare with Logistic Regression → Select Random Forest → Save with Joblib → Serve with FastAPI
Tech: Python, Scikit-learn, Pandas, FastAPI
GitHub: ${GH}/heart-disease-risk-predictor`,
      education: `B.Tech CSE, Bapatla Engineering College (expected 2027) - 88.65%
Intermediate MPC, Sri Chaitanya Junior College (2023) - 96.4%
SSC, MVRS Viveka High School (2021) - GPA 10.0`,
      experience: `Generative AI & LLMs Intern, SkillDzire (May - June 2026)
Automated text-processing tasks with prompt engineering and LLM APIs.
Machine Learning Intern, SkillDzire (May - June 2025)
Preprocessed datasets and trained, tuned and evaluated models with Scikit-learn.`,
      certifications: `Generative AI Fundamentals - Google Cloud
AWS Cloud Quest: Cloud Practitioner (Badge) - AWS Skill Builder
Python Fundamentals for Beginners - UniAthena`,
      resume: 'My resume (PDF):',
      github: GH,
      linkedin: 'https://www.linkedin.com/in/n-bhargav-shanmukha-sai/',
      email: 'nandibhargav18@gmail.com',
      contact: `Email: nandibhargav18@gmail.com
GitHub: ${GH}
LinkedIn: https://www.linkedin.com/in/n-bhargav-shanmukha-sai/`
    };
    const prompt = termInput.closest('.term-prompt');
    const history = [];
    let index = 0;

    function printLine(text, className){
      const p = document.createElement('p');
      p.className = 'term-line' + (className ? ' ' + className : '');
      // split() with a capture group puts links and emails at odd positions
      text.split(/(https:\/\/\S+|[\w.]+@[\w.]+\.\w+)/).forEach((part, i) => {
        if (i % 2 === 0) return p.append(part);
        const a = document.createElement('a');
        a.textContent = part;
        if (part.startsWith('https')){ a.href = part; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        else a.href = 'mailto:' + part;
        p.append(a);
      });
      terminalBody.insertBefore(p, prompt);
      return p;
    }

    function runCommand(raw){
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      history.push(cmd);
      index = history.length;
      if (cmd === 'clear'){
        terminalBody.querySelectorAll('.term-line').forEach(el => el.remove());
        return;
      }
      const echo = printLine('$ ' + cmd, 'term-cmd');
      const known = Object.prototype.hasOwnProperty.call(commands, cmd);
      (known ? commands[cmd] : `Command not found: ${cmd}\nType help to see what you can ask.`)
        .split('\n').forEach(line => {
          const p = printLine(line);
          if (cmd !== 'help') return;
          // command names in help can be clicked or tapped
          const [name, info] = line.split(' - ');
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = name;
          b.addEventListener('click', (e) => { e.stopPropagation(); runCommand(name); });
          p.replaceChildren(b, ' - ' + info);
        });
      if (cmd === 'resume'){
        const a = document.createElement('a');
        a.href = 'assets/resume.pdf';
        a.download = 'Bhargav_Shanmukha_Sai_Resume.pdf';
        a.textContent = 'Download resume';
        printLine('').append(a);
      }
      // show each answer from its first line
      terminalBody.scrollTop = echo.offsetTop - 8;
    }

    const cursorLine = document.getElementById('term-cursor-line');
    const mirror = () => { cursorLine.textContent = termInput.value; };
    termInput.addEventListener('input', mirror);

    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter'){
        e.preventDefault();
        runCommand(termInput.value);
        termInput.value = '';
        mirror();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown'){
        e.preventDefault();
        index = Math.max(0, Math.min(history.length, index + (e.key === 'ArrowUp' ? -1 : 1)));
        termInput.value = history[index] || '';
        mirror();
      }
    });
    terminal.addEventListener('click', (e) => {
      if (!e.target.closest('a') && !String(window.getSelection())) termInput.focus({ preventScroll: true });
    });
  }

  /* =========================================================
     CONTACT — Gmail web compose (primary) + clipboard copy (fallback).
     No mailto: / native app hand-off is triggered here — that's what
     caused the earlier "lag" and the "it can't working" reports on
     devices with no default mail app configured. Gmail's compose URL
     is just a normal https link that opens in a new tab and works on
     any device signed into a Google account, with copy-to-clipboard
     as a universal fallback for everyone else.
  ========================================================= */
  const GMAIL_TO = 'nandibhargav18@gmail.com';

  function gmailComposeUrl(subject, body){
    const params = new URLSearchParams({ view: 'cm', fs: '1', to: GMAIL_TO, su: subject, body });
    return `https://mail.google.com/mail/?${params.toString()}`;
  }

  const form = document.getElementById('contact-form');
  if (form){
    function validate(){
      let valid = true;
      form.querySelectorAll('.form-row').forEach(row => row.classList.remove('error'));
      form.querySelectorAll('.form-error').forEach(el => el.textContent = '');

      const name = form.querySelector('#cf-name');
      const email = form.querySelector('#cf-email');
      const message = form.querySelector('#cf-message');

      function fail(input, msg){
        valid = false;
        input.closest('.form-row').classList.add('error');
        form.querySelector(`.form-error[data-for="${input.id}"]`).textContent = msg;
      }

      if (!name.value.trim()) fail(name, 'Please enter your name.');
      if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) fail(email, 'Please enter a valid email address.');
      if (!message.value.trim()) fail(message, 'Please enter a message.');

      return { valid, name, email, message };
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const { valid, name, email, message } = validate();
      const note = document.getElementById('form-note');
      if (!valid) return;

      const subject = `Portfolio Contact from ${name.value.trim()}`;
      const bodyText = `${message.value.trim()}\n\nName: ${name.value.trim()}\nEmail: ${email.value.trim()}`;

      window.open(gmailComposeUrl(subject, bodyText), '_blank', 'noopener');
      note.textContent = 'Gmail compose was requested in a new tab. Nothing is sent until you press Send. If no tab opened, use “copy message instead”.';
      note.style.color = 'var(--cyan)';
    });

    const copyMsgBtn = document.getElementById('copy-message-btn');
    if (copyMsgBtn){
      copyMsgBtn.addEventListener('click', async () => {
        const { valid, name, email, message } = validate();
        const note = document.getElementById('form-note');
        if (!valid) return;

        const text = `To: ${GMAIL_TO}\nSubject: Portfolio Contact from ${name.value.trim()}\n\n${message.value.trim()}\n\nName: ${name.value.trim()}\nEmail: ${email.value.trim()}`;
        try {
          await navigator.clipboard.writeText(text);
          note.textContent = `Copied — paste it into an email to ${GMAIL_TO}.`;
          note.style.color = 'var(--cyan)';
        } catch (err) {
          note.textContent = `Could not copy automatically — email ${GMAIL_TO} directly instead.`;
          note.style.color = 'var(--magenta)';
        }
      });
    }
  }

  /* ---------- Hero email actions ---------- */
  const gmailHeroBtn = document.getElementById('gmail-hero-btn');
  if (gmailHeroBtn){
    gmailHeroBtn.addEventListener('click', () => {
      window.open(gmailComposeUrl('Hello from your portfolio', ''), '_blank', 'noopener');
    });
  }

  const copyEmailHero = document.getElementById('copy-email-hero');
  if (copyEmailHero){
    const original = copyEmailHero.textContent;
    copyEmailHero.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(GMAIL_TO);
        copyEmailHero.textContent = 'Copied ✓';
      } catch (err) {
        copyEmailHero.textContent = 'Copy failed — email directly';
      }
      setTimeout(() => { copyEmailHero.textContent = original; }, 2200);
    });
  }

});
