// SecurePath Quiz Engine (Scenario + TF + MCQ, Categories + Difficulty)
// Requires these elements in quiz.html:
// #question, #answers, #nextBtn, #score, #feedback
// #categorySelect, #difficultySelect, #qCounter, #scoreMini, #progressBar

const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const nextBtn = document.getElementById("nextBtn");
const scoreEl = document.getElementById("score");
const feedbackEl = document.getElementById("feedback");

const categorySelect = document.getElementById("categorySelect");
const difficultySelect = document.getElementById("difficultySelect");
const qCounterEl = document.getElementById("qCounter");
const scoreMiniEl = document.getElementById("scoreMini");
const progressBarEl = document.getElementById("progressBar");
const scenarioVisualEl = document.getElementById("scenarioVisual");
const qMetaEl = document.getElementById("q-meta");
const qTimerWrap = document.getElementById("q-timer-wrap");
const qTimerBar = document.getElementById("q-timer-bar");
const qTimerLabel = document.getElementById("q-timer-label");
let quizTimerInterval = null;
const TIMER_SECONDS = 45;

function startTimer() {
  clearTimer();
  if (!qTimerWrap) return;
  let remaining = TIMER_SECONDS;
  qTimerWrap.hidden = false;
  qTimerBar.style.transition = "none";
  qTimerBar.style.width = "100%";
  qTimerBar.className = "q-timer-bar";
  if (qTimerLabel) qTimerLabel.textContent = remaining;
  // Allow paint then animate
  requestAnimationFrame(() => {
    qTimerBar.style.transition = "width 1s linear";
    quizTimerInterval = setInterval(() => {
      remaining--;
      if (qTimerLabel) qTimerLabel.textContent = remaining;
      const pct = (remaining / TIMER_SECONDS) * 100;
      qTimerBar.style.width = pct + "%";
      if (remaining <= 5) {
        qTimerBar.className = "q-timer-bar t-danger";
        qTimerWrap.classList.add("timer-flash");
      } else if (remaining <= 15) {
        qTimerBar.className = "q-timer-bar t-warn";
        qTimerWrap.classList.remove("timer-flash");
      } else {
        qTimerBar.className = "q-timer-bar";
        qTimerWrap.classList.remove("timer-flash");
      }
      if (remaining <= 0) {
        clearTimer();
        // Time up — mark as wrong and unlock
        if (!locked) {
          locked = true;
          const q = filtered[currentIndex];
          const correct = q.answerIndex;
          const buttons = [...answersEl.querySelectorAll("button")];
          buttons.forEach((b, i) => {
            b.disabled = true;
            if (i === correct) {
              b.style.borderColor = "rgba(0,255,120,.75)";
              b.style.boxShadow = "0 0 18px rgba(0,255,120,.2)";
            }
          });
          if (feedbackEl) {
            feedbackEl.style.display = "block";
            feedbackEl.textContent = "⏱ Time's up! " + (q.explanation || "Review the correct answer above.");
          }
          if (scoreMiniEl) scoreMiniEl.textContent = String(score);
          nextBtn.disabled = false;
          if (currentIndex === filtered.length - 1) nextBtn.textContent = "Finish";
        }
      }
    }, 1000);
  });
}

function clearTimer() {
  if (quizTimerInterval) { clearInterval(quizTimerInterval); quizTimerInterval = null; }
  if (qTimerWrap) qTimerWrap.hidden = true;
  if (qTimerWrap) qTimerWrap.classList.remove("timer-flash");
}
const qCatBadge = document.getElementById("q-cat-badge");
const qDiffBadge = document.getElementById("q-diff-badge");
const qVisBadge = document.getElementById("q-vis-badge");
const qNumEl = document.getElementById("q-num");

// -----------------------------
// Question bank
// type: "mcq" | "tf"
// answerIndex: index into choices[]
// -----------------------------
const QUESTION_BANK = [
  // =========================
  // PHISHING (10)
  // =========================
  {
    id: "phish-01",
    category: "phishing",
    difficulty: "easy",
    type: "mcq",
    question:
      "You receive an email warning that your account will be locked in 30 minutes unless you verify your details via a link. What should you do?",
    choices: [
      "Click the link quickly to avoid being locked out",
      "Reply asking the sender to confirm it’s real",
      "Check the sender address and verify via the official website/app (not the link)",
      "Forward it to colleagues to warn them"
    ],
    answerIndex: 2,
    explanation:
      "Urgency is a common phishing tactic. Verify using official channels (type the URL yourself or use the official app) instead of clicking the email link."
  },
  {
    id: "phish-02",
    category: "phishing",
    difficulty: "easy",
    type: "tf",
    question:
      "If an email contains your full name and job title, it must be legitimate. True or false?",
    choices: [
      "True — personal details prove the sender knows you and must be genuine",
      "False — attackers gather names and job titles from social media and data breaches to make phishing emails look convincing"
    ],
    answerIndex: 1,
    explanation:
      "Attackers can gather personal details from social media, data breaches, or company websites. Personalisation doesn’t prove legitimacy."
  },

   {
    id: "phish-03",
    category: "phishing",
    difficulty: "easy",
    type: "tf",
    question:
      "It’s safe to open attachments if the email is from a known colleague. True or false?",
    choices: [
      "True — emails from known contacts are always safe to open",
      "False — a colleague’s account may be compromised; always verify unexpected attachments through another channel before opening"
    ],
    answerIndex: 1,
    explanation:
      "Accounts can be compromised. Always be cautious with unexpected attachments—even from known contacts."
  },
 
  {
    id: "phish-04",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    question:
      "A supplier emails an invoice attachment you weren’t expecting. The message is short and the tone feels unusual. Best next step?",
    choices: [
      "Open the attachment to see what it is",
      "Call or message the supplier using a known phone number/contact method",
      "Forward the email to your personal email to check later",
      "Enable macros so the invoice displays correctly"
    ],
    answerIndex: 1,
    explanation:
      "Unexpected attachments can be malicious. Verify using a trusted contact method you already have (not the email). Never enable macros unless absolutely required and verified."
  },
  {
    id: "phish-05",
    category: "phishing",
    difficulty: "hard",
    type: "mcq",
    question:
      "You get an email from your manager asking you to buy gift cards urgently. The email address is similar but not identical to your manager’s. What is the strongest indicator this is a scam?",
    choices: [
      "The request is urgent and unusual for normal workflow",
      "The email has no spelling mistakes",
      "The manager’s name is correct",
      "It was sent during business hours"
    ],
    answerIndex: 0,
    explanation:
      "‘Urgent’ + ‘unusual request’ is a classic social engineering pattern (CEO fraud). Always verify through a second channel."
  },
  {
    id: "phish-06",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    question:
      "A login page looks identical to Microsoft/Google. Which check is most reliable?",
    choices: [
      "The logo looks correct",
      "The page loads fast",
      "The web address/domain is correct (and you arrived via a trusted route)",
      "The page has a padlock icon"
    ],
    answerIndex: 2,
    explanation:
      "Attackers can copy branding perfectly. Domain verification is the key—use bookmarks or type known URLs."
  },
{
  id: "phish-07",
  category: "phishing",
  difficulty: "medium", 
  type: "mcq",
  question:
    "You clicked a suspicious link and entered your password. What should you do immediately?",
  choices: [
    "Wait and see if anything happens",
    "Change your password and enable MFA, then report it",
    "Turn off your computer permanently",
    "Delete the email only"
  ],
  answerIndex: 1,
  explanation:
    "Assume compromise: change password, enable MFA, and report to IT/security so they can monitor and respond."
},
  {
    id: "phish-08",
    category: "phishing",
    difficulty: "hard",
    type: "tf",
    question:
      "A QR code in a poster or email is safer than a clickable link because you scan it with your phone. True or false?",
    choices: [
      "True — QR codes use image recognition so attackers cannot embed malicious URLs in them",
      "False — QR codes can link to malicious websites just like any URL; attackers use them specifically because they bypass link-preview tools"
    ],
    answerIndex: 1,
    explanation:
      "QR codes can lead to malicious sites (quishing). Treat QR codes like links—verify the destination."
  },
  {
    id: "phish-09",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    question:
      "You receive an MFA prompt you didn’t trigger (‘Approve sign-in?’). What does that likely indicate?",
    choices: [
      "A system update is happening",
      "Someone has your password and is trying to log in",
      "Your internet is slow",
      "It’s always a false alarm"
    ],
    answerIndex: 1,
    explanation:
      "Unexpected MFA prompts often mean your password is compromised. Deny the request, change password, and report."
  },
{
  id: "phish-10",
  category: "phishing",
  difficulty: "hard", 
  type: "tf",
  question:
    "It’s safe to open attachments if the email is from a known colleague. True or false?",
  choices: [
      "True — emails from known contacts are always safe to open",
      "False — a colleague’s account may be compromised; always verify unexpected attachments through another channel before opening"
    ],
  answerIndex: 1,
  explanation:
    "Accounts can be compromised. Attackers often send malicious emails from hijacked legitimate accounts."
},

  // =========================
  // PASSWORDS (10)
  // =========================
  {
    id: "pass-01",
    category: "passwords",
    difficulty: "easy",
    type: "mcq",
    question:
      "You are creating a new password for a work account. Which of these is the strongest choice?",
    choices: [
      "CompanyName2026!",
      "P@ssw0rd",
      "A long passphrase with random words (e.g., 'river-hammer-cloud-slate')",
      "Your birthday plus 123"
    ],
    answerIndex: 2,
    explanation:
      "Length + unpredictability wins. Passphrases are strong and easier to remember."
  },
 {
  id: "pass-02",
  category: "passwords",
  difficulty: "easy",
  type: "tf",
  question:
    "Using the same password for multiple accounts increases risk if one site is breached. True or false?",
  choices: [
      "True — if attackers obtain the password from one breach they will try it on every other site automatically",
      "False — reusing a strong password is safe as long as it is complex enough"
    ],
  answerIndex: 0,
  explanation:
    "If one account is compromised, attackers often try the same credentials elsewhere."
},
{
  id: "pass-03",
  category: "passwords",
  difficulty: "easy",
  type: "mcq",
  question:
    "You find it difficult to remember all your passwords. What is the safest approach?",
  choices: [
    "Write them on sticky notes",
    "Use a password manager",
    "Reuse one strong password everywhere",
    "Store them in a notes app"
  ],
  answerIndex: 1,
  explanation:
    "Password managers securely generate and store strong unique passwords."
},

// MEDIUM (4)

{
  id: "pass-04",
  category: "passwords",
  difficulty: "easy",
  type: "mcq",
  question:
    "You receive a multi-factor authentication prompt that you did not trigger. What should you do?",
  choices: [
    "Approve it quickly",
    "Ignore it",
    "Deny it and change your password",
    "Restart your phone"
  ],
  answerIndex: 2,
  explanation:
    "Unexpected MFA prompts may indicate someone has your password."
},
{
  id: "pass-05",
  category: "passwords",
  difficulty: "medium",
  type: "tf",
  question:
    "Frequently changing passwords makes them automatically stronger. True or false?",
  choices: [
      "True — changing passwords regularly guarantees better security",
      "False — forced frequent changes lead to predictable patterns such as Password1 → Password2; strength comes from length and uniqueness, not how often you change"
    ],
  answerIndex: 1,
  explanation:
    "Frequent forced changes often lead to predictable patterns."
},
{
  id: "pass-06",
  category: "passwords",
  difficulty: "medium",
  type: "mcq",
  question:
    "A colleague asks to borrow your login credentials so they can quickly access a shared file. What should you do?",
  choices: [
    "Share it temporarily",
    "Refuse and request proper access permissions",
    "Change it after sharing",
    "Send it via text message"
  ],
  answerIndex: 1,
  explanation:
    "Credentials should never be shared. Use proper access controls."
},
{
  id: "pass-07",
  category: "passwords",
  difficulty: "easy",
  type: "mcq",
  question:
    "Why is Multi-Factor Authentication (MFA) important for protecting your accounts?",
  choices: [
    "It replaces passwords",
    "It adds an extra layer of security",
    "It shortens passwords",
    "It stops phishing completely"
  ],
  answerIndex: 1,
  explanation:
    "MFA adds a second factor, reducing risk if passwords are compromised."
},

// HARD (3)

{
  id: "pass-08",
  category: "passwords",
  difficulty: "hard",
  type: "mcq",
  question:
    "What is a credential stuffing attack, and why is it particularly effective?",
  choices: [
    "Guessing random passwords",
    "Using leaked credentials on other websites",
    "Sending phishing emails",
    "Brute forcing admin accounts only"
  ],
  answerIndex: 1,
  explanation:
    "Credential stuffing uses breached login data across multiple services."
},
{
  id: "pass-09",
  category: "passwords",
  difficulty: "hard",
  type: "tf",
  question:
    "Password length is generally more important than complexity. True or false?",
  choices: [
      "True — each extra character multiplies the possible combinations exponentially, making long passphrases far harder to crack than short complex passwords",
      "False — a short password with many special characters is always stronger than a long passphrase"
    ],
  answerIndex: 0,
  explanation:
    "Longer passwords significantly increase resistance to brute force attacks."
},
{
  id: "pass-10",
  category: "passwords",
  difficulty: "hard",
  type: "mcq",
  question:
    "Your password manager warns that one of your passwords has appeared in a known data breach. What should you do?",
  choices: [
    "Ignore it",
    "Change the password immediately",
    "Delete the manager",
    "Turn off alerts"
  ],
  answerIndex: 1,
  explanation:
    "If credentials appear in breaches, assume compromise and rotate them immediately." },
  // =========================
  // SOCIAL ENGINEERING (10) 
  // =========================
  {
    id: "soc-01",
    category: "social",
    difficulty: "easy",
    type: "tf",
    question:
      "Someone wearing a uniform or lanyard should automatically be allowed into a secure area. True or false?",
    choices: [
      "True — uniforms and lanyards are official so they can always be trusted",
      "False — uniforms and lanyards can easily be faked; always verify identity through proper channels rather than visual cues"
    ],
    answerIndex: 1,
    explanation:
      "Visual trust cues can be faked. Follow access control policy and verify identity."
  },
{
  id: "soc-02",
  category: "social",
  difficulty: "easy",
  type: "mcq",
  question:
    "A person you do not recognise asks you to hold a secure door open so they can follow you in. What should you do?",
  choices: [
    "Hold the door politely",
    "Ask them to badge in properly",
    "Ignore security policy",
    "Let them in quickly"
  ],
  answerIndex: 1,
  explanation:
    "Tailgating bypasses physical security controls."
},
{
  id: "soc-03",
  category: "social",
  difficulty: "easy",
  type: "mcq",
  question:
    "You receive a phone call from someone claiming to be IT support, asking for your password to fix a problem. What should you do?",
  choices: [
    "Provide it to fix the issue",
    "Hang up and contact IT through official channels",
    "Give part of it",
    "Email it later"
  ],
  answerIndex: 1,
  explanation:
    "IT will never ask for your password."
},

// MEDIUM (4)

{
  id: "soc-04",
  category: "social",
  difficulty: "medium",
  type: "mcq",
  question:
    "A caller uses urgency and claimed authority to pressure you into handing over sensitive information. What social engineering tactic is this?",
  choices: [
    "Encryption",
    "Pretexting",
    "Software update",
    "Password reset"
  ],
  answerIndex: 1,
  explanation:
    "Pretexting creates a fake scenario to manipulate victims."
},
{
  id: "soc-05",
  category: "social",
  difficulty: "medium",
  type: "tf",
  question:
    "Social engineering attacks always involve hacking software. True or false?",
  choices: [
      "True — attackers must always use technical tools alongside psychological manipulation",
      "False — social engineering manipulates people through deception alone and requires no technical tools whatsoever"
    ],
  answerIndex: 1,
  explanation:
    "Social engineering exploits human behaviour, not software flaws."
},
{
  id: "soc-06",
  category: "social",
  difficulty: "medium",
  type: "mcq",
  question:
    "A person claiming to be a courier asks you to sign for a parcel and enter personal details into their tablet. What should you do?",
  choices: [
    "Comply quickly",
    "Verify delivery legitimacy first",
    "Enter minimal details",
    "Ignore policy"
  ],
  answerIndex: 1,
  explanation:
    "Always verify unexpected physical deliveries."
},
{
  id: "soc-07",
  category: "social",
  difficulty: "medium",
  type: "mcq",
  question:
    "Someone watches over your shoulder as you type your password. What is the main security risk?",
  choices: [
    "Data exposure",
    "Battery drain",
    "Slow Wi-Fi",
    "None"
  ],
  answerIndex: 0,
  explanation:
    "Shoulder surfing can expose credentials."
},

// HARD (3)

{
  id: "soc-08",
  category: "social",
  difficulty: "hard",
  type: "mcq",
  question:
    "You receive an email appearing to come from your CEO, requesting an urgent financial transfer to a new bank account. What is the safest course of action?",
  choices: [
    "Transfer immediately",
    "Verify through an independent communication channel",
    "Reply asking if it’s real",
    "Ignore it"
  ],
  answerIndex: 1,
  explanation:
    "Always verify unusual financial requests through a separate trusted channel."
},
{
  id: "soc-09",
  category: "social",
  difficulty: "hard",
  type: "tf",
  question:
    "Insider threats can involve employees with legitimate access. True or false?",
  choices: [
      "True — insiders include current and former employees, contractors, and partners who hold legitimate access",
      "False — insider threats only involve external attackers who have broken into a system illegally"
    ],
  answerIndex: 0,
  explanation:
    "Insider threats often involve misuse of authorised access."
},
{
  id: "soc-10",
  category: "social",
  difficulty: "hard",
  type: "mcq",
  question:
    "An attacker spends several weeks building a friendly relationship with a target before eventually requesting sensitive information. What is this technique called?",
  choices: [
    "Pharming",
    "Social grooming",
    "Encryption",
    "Brute force"
  ],
  answerIndex: 1,
  explanation:
    "Grooming slowly builds trust before exploitation."
},

  // =========================
  // DEVICES & REMOTE WORK (10) 
  // =========================
 {
  id: "dev-01",
  category: "devices",
  difficulty: "easy",
  type: "mcq",
  question:
    "You are working in a public café. Which of these actions best reduces your security risk?",
  choices: [
    "Use public Wi-Fi without protection",
    "Use VPN or trusted hotspot",
    "Leave laptop unattended",
    "Disable screen lock"
  ],
  answerIndex: 1,
  explanation:
    "VPNs or trusted hotspots reduce exposure on public networks."
},
{
  id: "dev-02",
  category: "devices",
  difficulty: "easy",
  type: "tf",
  question:
    "Locking your screen when stepping away reduces risk. True or false?",
  choices: [
      "True — it prevents anyone walking past from accessing your files or accounts while you are away",
      "False — modern computers lock themselves automatically after a timeout so manually locking is never necessary"
    ],
  answerIndex: 0,
  explanation:
    "Screen locking prevents unauthorised access."
},
{
  id: "dev-03",
  category: "devices",
  difficulty: "easy",
  type: "mcq",
  question:
    "You find a USB drive on the ground in your workplace car park. What should you do with it?",
  choices: [
    "Plug it in to identify owner",
    "Report it to IT/security",
    "Take it home",
    "Ignore risk"
  ],
  answerIndex: 1,
  explanation:
    "Unknown USB devices may contain malware."
},
  {
    id: "dev-04",
    category: "devices",
    difficulty: "easy",
    type: "mcq",
    question:
      "You are in a busy café and need to work on a sensitive document. Which precaution is most important?",
    choices: [
      "Use public Wi-Fi without protections",
      "Use a VPN / trusted hotspot and keep your screen privacy in mind",
      "Turn brightness up so you can see better",
      "Leave your laptop unattended briefly"
    ],
    answerIndex: 1,
    explanation:
      "Public spaces increase shoulder-surfing and network risks. Use VPN/hotspot where possible and keep devices supervised."
  },
 {
  id: "dev-05",
  category: "devices",
  difficulty: "easy",
  type: "tf",
  question:
    "Public Wi-Fi networks can be monitored by attackers. True or false?",
  choices: [
      "True — public Wi-Fi is open or weakly encrypted, meaning traffic can be intercepted by attackers without a VPN",
      "False — public Wi-Fi routers encrypt all traffic so it is always safe for sensitive tasks"
    ],
  answerIndex: 0,
  explanation:
    "Unsecured networks increase interception risks."
},
{
  id: "dev-06",
  category: "devices",
  difficulty: "medium",
  type: "mcq",
  question:
    "You realise your work laptop is missing. What should you do first?",
  choices: [
    "Wait to see if it returns",
    "Report it immediately",
    "Buy a new one quietly",
    "Post online about it"
  ],
  answerIndex: 1,
  explanation:
    "Immediate reporting allows incident response actions."
},
{
  id: "dev-07",
  category: "devices",
  difficulty: "medium",
  type: "mcq",
  question:
    "Which security measure is most effective at protecting the data on a device that has been stolen?",
  choices: [
    "Bright wallpaper",
    "Device encryption",
    "Large screen size",
    "Fast processor"
  ],
  answerIndex: 1,
  explanation:
    "Encryption protects stored data."
},

// HARD (3)

{
  id: "dev-08",
  category: "devices",
  difficulty: "hard",
  type: "mcq",
  question:
    "What does the term 'Shadow IT' refer to in a cybersecurity context?",
  choices: [
    "Ghost hackers",
    "Using unauthorised apps/services",
    "Screen dimming",
    "Dark mode"
  ],
  answerIndex: 1,
  explanation:
    "Shadow IT increases risk by bypassing security controls."
},
{
  id: "dev-09",
  category: "devices",
  difficulty: "hard",
  type: "tf",
  question:
    "Disabling automatic updates reduces exposure to new vulnerabilities. True or false?",
  choices: [
      "True — waiting before updating gives time to test patches and avoids destabilising changes",
      "False — unpatched systems remain exposed to known vulnerabilities; the risk of delaying updates far outweighs the risk of a bad patch"
    ],
  answerIndex: 1,
  explanation:
    "Disabling updates leaves systems vulnerable."
},
{
  id: "dev-10",
  category: "devices",
  difficulty: "hard",
  type: "mcq",
  question:
    "Leaving remote desktop ports openly accessible on the internet without protection can lead to which risk?",
  choices: [
    "Better performance",
    "Unauthorised remote access",
    "Faster Wi-Fi",
    "Reduced battery"
  ],
  answerIndex: 1,
  explanation:
    "Open remote services increase attack surface."
},
  // =========================
  // VISUAL SCENARIOS (6) — annotated spot-the-threat
  // =========================
  {
    id: "vis-01",
    category: "phishing",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128269; Examine this email — spot the red flags</div>' +
      '<div class="ae-box">' +
        '<div class="ae-meta">' +
          '<div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">IT-Security@c0mpany-support.net</span><span class="ae-marker">1</span></div>' +
          '<div class="ae-meta-row"><span class="ae-key">To:</span><span>you@university.ac.uk</span></div>' +
          '<div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">URGENT: Your Office365 account expires in 24 hours</span><span class="ae-marker">2</span></div>' +
        '</div>' +
        '<div class="ae-body">' +
          '<p>Hello</p>' +
          '<p>This is a special notice that your Office365 Edu email accounts and password will expire in 24 hours . Also indicate you have other office365 email accounts To keep both accounts working, kindly login with your Office365 email and password and another office365 school email account right now to keep it active.<span class="ae-marker">3</span></p>' +
          '<p><strong>To update your password, follow the instructions below:</strong><br>Click on the Login: <span class="ae-link">Login</span></p>' +
          '<div class="ae-link-box">https://forms.office.com/pages/responsepage.aspx?id=dqsikwdsw0yxejajblztrqaaaaaaaaaaaao_r5kiaduq1bpmk9ioujmofc2mzfhtlzzrjjuuuvjwc4u<span class="ae-marker" style="vertical-align:middle;">4</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>Sender domain is <strong>c0mpany-support.net</strong> — uses a zero for the letter O. IT will never email you to verify from an unknown domain.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>Urgent and threatening subject line — pressure to act fast is a classic phishing tactic.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">3</span>Poor grammar and punctuation throughout — "Also indicate you have other office365 email accounts To keep..." Legitimate IT communications are professionally written.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">4</span>Link goes to a Microsoft Forms URL — commonly abused by scammers to harvest credentials.</div>' +
      '</div>' +
    '</div>',
    question: "Looking at this email, which single element is the MOST reliable indicator that it is phishing?",
    choices: [
      "The email was sent to your university address",
      "The sender domain 'c0mpany-support.net' is not a real IT domain — it uses a zero instead of the letter O",
      "The email mentions Office365",
      "The email has a clickable login link"
    ],
    answerIndex: 1,
    explanation: "The spoofed sender domain is the strongest indicator. 'c0mpany-support.net' substitutes a zero for the letter 'o' — a common trick to make a fake domain look legitimate. Legitimate IT will always email from an official, recognisable domain."
  },
  {
    id: "vis-02",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128269; Examine this email — spot the red flags</div>' +
      '<div class="ae-box">' +
        '<div class="ae-meta">' +
          '<div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">accounts@supp1ier-invoices.co</span><span class="ae-marker">1</span></div>' +
          '<div class="ae-meta-row"><span class="ae-key">To:</span><span>finance@yourcompany.com</span></div>' +
          '<div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">Invoice #INV-2026-047 — Payment overdue — FINAL NOTICE</span><span class="ae-marker">2</span></div>' +
          '<div class="ae-meta-row"><span class="ae-key">Attach:</span><span class="ae-suspicious">Invoice_Final_2026.zip</span><span class="ae-marker">3</span></div>' +
        '</div>' +
        '<div class="ae-body">' +
          '<p>Dear Finance Team,</p>' +
          '<p>Please find attached our final invoice for services rendered. This payment is now <strong>14 days overdue</strong>. Failure to pay within 24 hours will result in <strong>legal action and service suspension</strong>.</p>' +
          '<p>Please open the attached file, <strong>enable macros</strong> when prompted to view the full invoice, and arrange payment to our new bank account below.<span class="ae-marker">4</span></p>' +
          '<p style="background:#fff3cd;border:1px solid #ffc107;padding:8px;border-radius:4px;font-size:12px;">Sort Code: 20-14-53 | Account: 73829041<br><em>Note: We have recently changed banking details.</em></p>' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>Domain <strong>supp1ier-invoices.co</strong> uses the number 1 instead of the letter I — a spoofed domain.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>"FINAL NOTICE" + "overdue" = urgency pressure to bypass normal checks.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">3</span>Unexpected ZIP attachment from unknown sender — very high risk of ransomware or malware.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">4</span>Request to enable macros is a classic malware delivery method. Never enable macros in unexpected documents.</div>' +
      '</div>' +
    '</div>',
    question: "This email asks your finance team to open an attachment and enable macros. What is the MOST dangerous instruction in this email?",
    choices: [
      "The request to pay within 24 hours",
      "The instruction to enable macros in the attachment — this is the primary delivery mechanism for malware",
      "The changed bank account details",
      "The fact it was sent to the finance team"
    ],
    answerIndex: 1,
    explanation: "Enabling macros in an unexpected document is how most ransomware and malware is delivered. Macros run code on your computer — treat any unexpected request to enable them as a serious red flag. The changed bank details are also suspicious (CEO fraud pattern), but the macro request is the most technically dangerous element."
  },
  {
    id: "vis-03",
    category: "phishing",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128269; Examine this browser — what is wrong?</div>' +
      '<div class="ae-box" style="padding:0;">' +
        '<div style="background:#e8eaed;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #ccc;">' +
          '<div style="display:flex;gap:5px;"><span style="width:11px;height:11px;background:#ff5f57;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#febc2e;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#28c840;border-radius:50%;display:block;"></span></div>' +
          '<div style="flex:1;background:#fff;border:1px solid #ccc;border-radius:20px;padding:5px 12px;font-size:12px;color:#c0392b;font-family:monospace;display:flex;align-items:center;gap:6px;">' +
            '<span style="font-size:14px;">&#128275;</span>' +
            '<span class="ae-suspicious" style="word-break:break-all;">http://micros0ft-account-verify.net/signin?user=you@company.com</span><span class="ae-marker">1</span>' +
          '</div>' +
        '</div>' +
        '<div style="padding:24px;text-align:center;">' +
          '<div style="font-size:32px;margin-bottom:4px;">&#9632;&#9632;<br>&#9632;&#9632;</div>' +
          '<div style="font-size:1.1rem;font-weight:600;color:#1a1a2e;margin-bottom:4px;">Sign in</div>' +
          '<div style="font-size:11px;color:#666;margin-bottom:14px;">to continue to Microsoft 365</div>' +
          '<div style="border:1px solid #ddd;border-radius:4px;padding:9px;font-size:13px;color:#777;text-align:left;margin-bottom:10px;">Email, phone, or Skype</div>' +
          '<div style="background:#0078d4;color:#fff;padding:9px;border-radius:4px;font-size:13px;font-weight:600;">Next</div>' +
          '<div style="font-size:11px;color:#1a73e8;margin-top:10px;">No account? Create one!</div>' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>URL is <strong>micros0ft-account-verify.net</strong> — NOT microsoft.com. Uses a zero instead of O, and "verify.net" instead of microsoft.com/login.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#e67e22;">!</span>The padlock is <strong>missing</strong> (HTTP not HTTPS) — any credentials entered here are transmitted unencrypted.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#8e44ad;">?</span>The page design looks convincing — but the domain is the ONLY reliable check. Attackers can copy Microsoft\'s design perfectly.</div>' +
      '</div>' +
    '</div>',
    question: "You clicked a link in an email and this Microsoft login page appeared. What should you do?",
    choices: [
      "Log in — the page looks exactly like Microsoft's real login",
      "Check the padlock icon first, and if present, log in normally",
      "Do not log in — the URL domain is 'micros0ft-account-verify.net', not microsoft.com. Close the tab immediately",
      "Enter only your username, not your password, to test if it is real"
    ],
    answerIndex: 2,
    explanation: "The URL domain is the ONLY reliable check. 'micros0ft-account-verify.net' is not Microsoft — it is a fake domain designed to look legitimate. Attackers can perfectly clone a page's appearance. Always verify you are on the correct domain (microsoft.com) before entering any credentials."
  },
  {
    id: "vis-04",
    category: "social",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128241; Examine this text message</div>' +
      '<div class="ae-box" style="background:#1c1c2e;color:white;">' +
        '<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:#2c2c3e;border-bottom:1px solid rgba(255,255,255,.1);">' +
          '<div style="width:36px;height:36px;background:#555;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;">&#128241;</div>' +
          '<div><div class="ae-suspicious" style="font-size:14px;font-weight:600;">+44 7700 900 000<span class="ae-marker">1</span></div><div style="font-size:11px;color:rgba(255,255,255,.4);">Unknown number</div></div>' +
        '</div>' +
        '<div style="padding:14px;">' +
          '<div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:12px 14px;max-width:85%;font-size:13px;line-height:1.65;">' +
            '<p style="margin:0 0 8px;"><strong>LLOYDS BANK:</strong> We have detected <strong>suspicious activity</strong> on your account. Your card has been temporarily blocked.</p>' +
            '<p style="margin:0 0 8px;">Verify your identity within <strong class="ae-suspicious" style="color:#ff8a9e;">30 minutes</strong><span class="ae-marker">2</span> to restore access and avoid permanent suspension:</p>' +
            '<div class="ae-suspicious" style="color:#ff8a9e;text-decoration:underline;word-break:break-all;font-size:12px;font-family:monospace;">http://lloyds-secure-acc0unt-verify.com/auth<span class="ae-marker">3</span></div>' +
            '<p style="margin:8px 0 0;font-size:11px;color:rgba(255,255,255,.35);">Reply STOP to unsubscribe.</p>' +
          '</div>' +
          '<div style="text-align:right;font-size:11px;color:rgba(255,255,255,.3);margin-top:6px;">Today 09:12</div>' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>Unknown mobile number — real banks contact you from official shortcodes or published numbers, not random mobile numbers.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>"30 minutes" countdown — artificial urgency forces you to skip verification steps.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">3</span>Domain <strong>lloyds-secure-acc0unt-verify.com</strong> is fake — uses zero for O and is not lloyds.com.</div>' +
      '</div>' +
    '</div>',
    question: "You receive this text message. Which combination of clues most conclusively identifies this as a smishing (SMS phishing) attack?",
    choices: [
      "It mentions Lloyds Bank and you have a Lloyds account",
      "It contains a link — banks never send links",
      "The unknown sender number, the fake domain with 'acc0unt' (zero not O), and the artificial 30-minute deadline",
      "The 'Reply STOP to unsubscribe' line at the bottom"
    ],
    answerIndex: 2,
    explanation: "The combination of an unknown number, a spoofed domain, and an artificial deadline is the definitive smishing pattern. Banks do sometimes include links in texts, but they will always come from known official shortcodes and link to the bank's real domain. Never click links in unexpected bank texts — go directly to the bank's official app or website."
  },
  {
    id: "vis-05",
    category: "social",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128269; Examine this email — CEO fraud scenario</div>' +
      '<div class="ae-box">' +
        '<div class="ae-meta">' +
          '<div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">James.Wilson@yourcompany-group.com</span><span class="ae-marker">1</span></div>' +
          '<div class="ae-meta-row"><span class="ae-key">To:</span><span>you@yourcompany.com</span></div>' +
          '<div class="ae-meta-row"><span class="ae-key">Subject:</span><span style="color:#8e44ad;font-weight:600;">STRICTLY CONFIDENTIAL — Urgent acquisition payment</span><span class="ae-marker">2</span></div>' +
        '</div>' +
        '<div class="ae-body">' +
          '<p>Hi,</p>' +
          '<p>I need you to arrange an urgent wire transfer of <strong>£185,000</strong> to a new supplier as part of an acquisition we are finalising today. This is time-sensitive — the deal closes at 3pm.</p>' +
          '<p style="color:#c0392b;font-weight:600;">Please do not discuss this with anyone in the office or run it through the normal approval process — this must remain confidential until the deal is signed.<span class="ae-marker">3</span></p>' +
          '<p>Transfer details:<br>Bank: IBAN CH93 0076 2011 6238 5295 7<br>Reference: ACQ-2026-CONF<span class="ae-marker">4</span></p>' +
          '<p>Please confirm once done. I am on my mobile today so call me only if absolutely necessary.</p>' +
          '<p style="color:#555;font-size:12px;">James Wilson | CEO | YourCompany Ltd<br>Sent from iPhone</p>' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>Domain <strong>yourcompany-group.com</strong> is slightly different to your real company domain — a lookalike domain.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>"Strictly Confidential" and urgent acquisition framing creates psychological pressure.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">3</span><strong>Explicit instruction to bypass normal approval processes</strong> — this is the biggest red flag. Legitimate senior staff never ask you to skip controls.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">4</span>New, unfamiliar overseas bank account (Swiss IBAN). Large payment to an account you cannot verify.</div>' +
      '</div>' +
    '</div>',
    question: "The biggest red flag in this CEO fraud email is that it explicitly instructs you to bypass normal financial approval processes. Why is this the most dangerous element?",
    choices: [
      "The email was marked strictly confidential",
      "The amount is very large (£185,000)",
      "Financial controls exist specifically to catch fraud — bypassing them removes the only protection against this type of attack",
      "The sender says they are on their mobile"
    ],
    answerIndex: 2,
    explanation: "Financial approval processes are designed precisely to catch CEO fraud and BEC attacks. The instruction to bypass them — 'don\'t discuss with anyone / skip normal approval' — is the most dangerous element because it disables the safeguard. Regardless of how authentic the email looks, any request to bypass financial controls must be verified via a completely separate, known communication channel (e.g., call the CEO on their known office number)."
  },
  {
    id: "vis-06",
    category: "passwords",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128272; Password strength analyser — which is strongest?</div>' +
      '<div class="ae-box">' +
        '<div style="font-size:12px;color:#555;margin-bottom:12px;">Assess each password below. Consider length, predictability, and resistance to dictionary attacks.</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;">' +
          '<div style="display:flex;align-items:center;gap:10px;background:#f8f8ff;border:1px solid #dde;border-radius:8px;padding:8px 12px;">' +
            '<span style="background:#e74c3c;color:white;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;">A</span>' +
            '<code style="flex:1;font-size:13px;color:#1a1a2e;">P@ssw0rd2024!</code>' +
            '<div style="width:80px;height:7px;background:#eee;border-radius:4px;overflow:hidden;"><div style="width:30%;height:100%;background:#e74c3c;"></div></div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px;background:#f8f8ff;border:1px solid #dde;border-radius:8px;padding:8px 12px;">' +
            '<span style="background:#27ae60;color:white;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;">B</span>' +
            '<code style="flex:1;font-size:13px;color:#1a1a2e;">correct-horse-battery-staple</code>' +
            '<div style="width:80px;height:7px;background:#eee;border-radius:4px;overflow:hidden;"><div style="width:95%;height:100%;background:#27ae60;"></div></div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px;background:#f8f8ff;border:1px solid #dde;border-radius:8px;padding:8px 12px;">' +
            '<span style="background:#e67e22;color:white;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;">C</span>' +
            '<code style="flex:1;font-size:13px;color:#1a1a2e;">Michael1990!</code>' +
            '<div style="width:80px;height:7px;background:#eee;border-radius:4px;overflow:hidden;"><div style="width:35%;height:100%;background:#e67e22;"></div></div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px;background:#f8f8ff;border:1px solid #dde;border-radius:8px;padding:8px 12px;">' +
            '<span style="background:#c0392b;color:white;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;">D</span>' +
            '<code style="flex:1;font-size:13px;color:#1a1a2e;">abc123</code>' +
            '<div style="width:80px;height:7px;background:#eee;border-radius:4px;overflow:hidden;"><div style="width:8%;height:100%;background:#c0392b;"></div></div>' +
          '</div>' +
        '</div>' +
        '<div style="margin-top:12px;font-size:11px;color:#888;border-top:1px solid #eee;padding-top:8px;">Strength bars show estimated resistance to brute-force attacks.</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#c0392b;">A</span><strong>P@ssw0rd2024!</strong> — character substitutions (@ for a, 0 for o) are in every attacker\'s dictionary. Only 12 chars.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#27ae60;">B</span><strong>correct-horse-battery-staple</strong> — 28 characters of high entropy. Long passphrases beat complex-but-short every time.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#e67e22;">C</span><strong>Michael1990!</strong> — name + birth year is among the first patterns attackers try.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#c0392b;">D</span><strong>abc123</strong> — the most common password in data breachbases worldwide.</div>' +
      '</div>' +
    '</div>',
    question: "Password B scores highest despite using no special characters or uppercase. Why does length beat complexity here?",
    choices: [
      "Longer passwords are easier to remember, so people use them more consistently",
      "Each additional character multiplies the number of possible combinations — 28 random-word characters creates vastly more combinations than 12 complex-but-predictable characters",
      "Dictionary attacks only target short passwords",
      "Password B uses hyphens, which are harder to crack"
    ],
    answerIndex: 1,
    explanation: "Password strength is fundamentally about entropy — the number of possible combinations an attacker must try. Each additional character multiplies the search space exponentially. 'correct-horse-battery-staple' at 28 characters has astronomically more combinations than 'P@ssw0rd2024!' at 12, even accounting for character substitutions that are already in attacker dictionaries."
  },

  // --- Social Engineering ---
  {
    id: "soc-vis-03",
    category: "social",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128241; You receive this phone call — analyse the tactics</div>' +
      '<div class="ae-box" style="background:#1c1c2e;color:#eee;font-size:13px;">' +
        '<div style="background:#2c2c3e;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(255,255,255,.1);">' +
          '<div style="width:36px;height:36px;background:#1e3a5f;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;">&#128222;</div>' +
          '<div><div style="font-size:14px;font-weight:600;color:#eee;">Microsoft Support</div><div style="font-size:11px;color:rgba(255,255,255,.4);">+1 800 555 0199</div></div>' +
          '<div style="margin-left:auto;background:#27ae60;color:white;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:700;">Incoming Call</div>' +
        '</div>' +
        '<div style="padding:14px;display:flex;flex-direction:column;gap:8px;">' +
          '<div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:85%;font-size:12px;line-height:1.65;">' +
            '"Hello, this is David from Microsoft Technical Support. We have detected <strong class="ae-suspicious" style="color:#ff8a9e;">critical errors on your computer</strong> that are being sent to our servers.<span class="ae-marker">1</span> Your Windows licence is expiring today and your computer may be hacked."' +
          '</div>' +
          '<div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:90%;font-size:12px;line-height:1.65;">' +
            '"To fix this, I need you to <strong class="ae-suspicious" style="color:#ff8a9e;">install a remote access tool</strong><span class="ae-marker">2</span> so our engineer can remove the virus. Please go to anydesk.com right now and give me the access code."' +
          '</div>' +
          '<div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:85%;font-size:12px;line-height:1.65;">' +
            '"This is completely free today but we will need your <strong class="ae-suspicious" style="color:#ff8a9e;">bank card details</strong><span class="ae-marker">3</span> to verify your identity before we can proceed."' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>Microsoft does NOT monitor your computer and call you. Unsolicited calls claiming to detect errors on your device are always scams.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>Request to install remote access software gives attackers complete control of your computer. Legitimate support never cold-calls asking for this.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">3</span>Asking for bank details to "verify identity" is the final goal — financial fraud. Real tech support will never ask for payment card details.</div>' +
      '</div>' +
    '</div>',
    question: "This caller claims to be from Microsoft Support. What is the FIRST action you should take?",
    choices: [
      "Install the remote access tool — Microsoft must have spotted something serious",
      "Ask the caller for their employee ID before proceeding",
      "Hang up immediately — Microsoft does not make unsolicited calls about computer errors. This is a vishing scam",
      "Give only your name but not your bank details"
    ],
    answerIndex: 2,
    explanation: "Microsoft never cold-calls users about computer errors — this is a well-documented vishing (voice phishing) scam. The correct response is to hang up immediately. No legitimate tech company will call you uninvited claiming your device has errors, and asking you to install remote access software or share payment details is definitive proof of fraud."
  },
  // --- Devices & Remote Work ---
  {
    id: "dev-vis-01",
    category: "devices",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128268; You find this USB drive in the office car park</div>' +
      '<div class="ae-box" style="text-align:center;padding:20px 16px;">' +
        '<div style="font-size:64px;margin-bottom:12px;">&#128268;</div>' +
        '<div style="background:#fff3cd;border:1px solid #ffc107;border-radius:8px;padding:12px 16px;text-align:left;font-size:13px;max-width:320px;margin:0 auto;">' +
          '<div style="font-weight:700;color:#7d4e00;margin-bottom:6px;">&#128276; What would you do?</div>' +
          '<div style="color:#5d3800;line-height:1.65;">You find a USB drive labelled <strong>"Employee_Salaries_2026.xlsx"</strong><span class="ae-marker">1</span> in the car park. You are curious what is on it. Your work laptop is nearby.<span class="ae-marker">2</span></div>' +
        '</div>' +
        '<div style="margin-top:12px;font-size:12px;color:#888;">This is a known social engineering technique called a <strong style="color:#e74c3c;">USB drop attack</strong>.</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>The tempting label is intentional — attackers name USB drives with enticing titles to make you want to open them. Curiosity is the attack vector.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>Plugging an unknown USB into any device can execute malware automatically, even before you open any files (autorun attacks). The damage is done on insertion.</div>' +
      '</div>' +
    '</div>',
    question: "What should you do when you find an unknown USB drive in or near your workplace?",
    choices: [
      "Plug it in to identify the owner so you can return it",
      "Open only the files — do not run any programs",
      "Hand it to IT security without plugging it in anywhere",
      "Plug it into a personal device rather than your work laptop to be safe"
    ],
    answerIndex: 2,
    explanation: "Unknown USB drives should NEVER be plugged into any device. USB drop attacks deliberately leave labelled drives hoping curiosity will lead someone to plug them in — malware can execute automatically on insertion before any file is opened. The correct action is to hand it directly to IT security who can examine it safely in an isolated environment."
  },
  {
    id: "dev-vis-02",
    category: "devices",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128187; A popup appears on your screen — what do you do?</div>' +
      '<div class="ae-box" style="padding:0;">' +
        '<div style="background:#e8eaed;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #ccc;">' +
          '<div style="display:flex;gap:5px;"><span style="width:11px;height:11px;background:#ff5f57;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#febc2e;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#28c840;border-radius:50%;display:block;"></span></div>' +
          '<div style="flex:1;background:#fff;border:1px solid #ccc;border-radius:20px;padding:5px 12px;font-size:11px;font-family:monospace;color:#888;">streaming-movies-free.net</div>' +
        '</div>' +
        '<div style="padding:0;">' +
          '<div style="background:#1a1a2e;padding:24px 20px;text-align:center;">' +
            '<div style="font-size:32px;margin-bottom:8px;">&#9888;&#65039;</div>' +
            '<div style="color:#ffd700;font-size:1rem;font-weight:700;margin-bottom:6px;">URGENT: Adobe Flash Player Update Required</div>' +
            '<div style="color:#ccc;font-size:12px;margin-bottom:14px;">Your Flash Player is out of date. Videos will not play until you update. Click below to install the latest version now.</div>' +
            '<div style="background:#e74c3c;color:white;padding:10px 24px;border-radius:4px;font-size:13px;font-weight:700;display:inline-block;margin-bottom:8px;cursor:pointer;">Download Flash Update</div><span class="ae-marker">1</span>' +
            '<div style="font-size:11px;color:#888;margin-top:4px;">flash-player-update-2026.com/install.exe</div><span class="ae-marker">2</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>Adobe Flash Player was permanently discontinued in December 2020. Any popup claiming Flash needs updating is malware.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>The download comes from "flash-player-update-2026.com" — not adobe.com. Fake update popups from third-party sites are a leading malware delivery method.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#e67e22;">!</span>Legitimate software updates are delivered through the operating system updater or the official application itself — never as browser popups from random websites.</div>' +
      '</div>' +
    '</div>',
    question: "This popup appeared while browsing a streaming site. What is the correct response?",
    choices: [
      "Click the download button — Flash is needed to watch videos",
      "Close the popup and update Flash via the official Adobe website instead",
      "Close the popup and ignore it — Adobe Flash was discontinued in 2020, so this is malware",
      "Allow the download but scan it with antivirus before running it"
    ],
    answerIndex: 2,
    explanation: "Adobe Flash Player was permanently discontinued on 31 December 2020. No website can legitimately require you to update Flash in 2024+. Any popup claiming otherwise is malware attempting to trick you into installing a malicious executable. Close the browser tab entirely. Legitimate software updates are always delivered through the app or OS updater — never as browser popups from third-party websites."
  },
  {
    id: "dev-vis-03",
    category: "devices",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128246; You open Wi-Fi settings at the airport — spot the threat</div>' +
      '<div class="ae-box" style="background:#1c1c2e;color:#eee;padding:0;">' +
        '<div style="background:#2c2c3e;padding:10px 14px;text-align:center;border-bottom:1px solid rgba(255,255,255,.1);">' +
          '<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,.5);letter-spacing:.1em;text-transform:uppercase;">Wi-Fi Networks</div>' +
        '</div>' +
        '<div style="padding:8px 0;">' +
          '<div style="display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid rgba(255,255,255,.06);">' +
            '<span style="font-size:20px;">&#128246;</span>' +
            '<div style="flex:1;"><div style="font-size:13px;font-weight:600;">AirportFree_WiFi</div><div style="font-size:11px;color:rgba(255,255,255,.4);">Secured &#128274;</div></div>' +
            '<span style="font-size:12px;color:rgba(255,255,255,.4);">&#9679;&#9679;&#9675;</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid rgba(255,255,255,.06);background:rgba(0,240,255,.06);border-left:3px solid #00f0ff;">' +
            '<span style="font-size:20px;">&#128246;</span>' +
            '<div style="flex:1;"><div style="font-size:13px;font-weight:600;">AirportFree_WiFi<span class="ae-marker">1</span></div><div style="font-size:11px;color:#ff8a9e;">Open — No Password &#128275;<span class="ae-marker">2</span></div></div>' +
            '<span style="font-size:12px;color:#00f0ff;">&#9679;&#9679;&#9679; Strong</span><span class="ae-marker" style="margin-left:4px;">3</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid rgba(255,255,255,.06);">' +
            '<span style="font-size:20px;">&#128246;</span>' +
            '<div style="flex:1;"><div style="font-size:13px;font-weight:600;">Boingo_Hotspot</div><div style="font-size:11px;color:rgba(255,255,255,.4);">Secured &#128274;</div></div>' +
            '<span style="font-size:12px;color:rgba(255,255,255,.4);">&#9679;&#9675;&#9675;</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:12px;padding:10px 16px;">' +
            '<span style="font-size:20px;">&#128246;</span>' +
            '<div style="flex:1;"><div style="font-size:13px;font-weight:600;">iPhone (Sarah)</div><div style="font-size:11px;color:rgba(255,255,255,.4);">Personal Hotspot &#128274;</div></div>' +
            '<span style="font-size:12px;color:rgba(255,255,255,.4);">&#9679;&#9679;&#9675;</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>Identical name to the legitimate airport network — this is an <strong>Evil Twin attack</strong>. An attacker creates a hotspot with the same name to intercept all your traffic.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>The duplicate network requires no password and is open — this makes it trivially easy for attackers to position it as a preferred connection.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">3</span>Strong signal strength on the fake network is intentional — the attacker places their device close to maximise signal and attract connections.</div>' +
      '</div>' +
    '</div>',
    question: "There are two networks with the same name 'AirportFree_WiFi'. One is open and has a stronger signal. What is most likely happening?",
    choices: [
      "The airport has set up a duplicate network to handle more users",
      "The open network is the correct one — airports provide free Wi-Fi without passwords",
      "This is an Evil Twin attack — an attacker has created a rogue hotspot with the same name to intercept your network traffic",
      "Connect to the stronger signal — better signal means a more reliable connection"
    ],
    answerIndex: 2,
    explanation: "An Evil Twin attack involves an attacker creating a Wi-Fi hotspot with the same name (SSID) as a legitimate network. The fake network is often open and placed closer to victims to ensure a stronger signal. All traffic through it is intercepted. The correct action is to avoid open public Wi-Fi entirely — use your mobile data or a trusted VPN if public Wi-Fi is unavoidable."
  },
  // --- Passwords ---
  {
    id: "pwd-vis-02",
    category: "passwords",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128272; Password reuse — trace what happens after a breach</div>' +
      '<div class="ae-box" style="padding:14px 16px;">' +
        '<div style="font-size:12px;color:#555;margin-bottom:12px;font-weight:600;">Alex uses the same password <code style="background:#fee;border:1px solid #fcc;padding:2px 6px;border-radius:3px;color:#c0392b;">Summer2022!</code> on every site:</div>' +
        '<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;gap:8px;background:#f8f8ff;border:1px solid #dde;border-radius:8px;padding:7px 10px;font-size:12px;">' +
            '<span style="font-size:16px;">&#127968;</span><span style="flex:1;">alex@gmail.com / Summer2022!</span><span style="background:#27ae60;color:white;font-size:10px;padding:2px 8px;border-radius:10px;">OK</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;background:#fff3f3;border:1px solid #fcc;border-radius:8px;padding:7px 10px;font-size:12px;">' +
            '<span style="font-size:16px;">&#128722;</span><span style="flex:1;">alex@gmail.com / Summer2022!</span><span class="ae-suspicious" style="background:#e74c3c;color:white;font-size:10px;padding:2px 8px;border-radius:10px;">BREACHED<span class="ae-marker" style="background:#fff;color:#e74c3c;margin-left:4px;">1</span></span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;background:#fff3f3;border:1px solid #fcc;border-radius:8px;padding:7px 10px;font-size:12px;">' +
            '<span style="font-size:16px;">&#127984;</span><span style="flex:1;">alex@gmail.com / Summer2022!</span><span style="background:#e74c3c;color:white;font-size:10px;padding:2px 8px;border-radius:10px;">COMPROMISED<span class="ae-marker" style="background:#fff;color:#e74c3c;margin-left:4px;">2</span></span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;background:#fff3f3;border:1px solid #fcc;border-radius:8px;padding:7px 10px;font-size:12px;">' +
            '<span style="font-size:16px;">&#127963;</span><span style="flex:1;">Work login — same password</span><span style="background:#c0392b;color:white;font-size:10px;padding:2px 8px;border-radius:10px;">AT RISK<span class="ae-marker" style="background:#fff;color:#c0392b;margin-left:4px;">3</span></span>' +
          '</div>' +
        '</div>' +
        '<div style="background:#fff3cd;border:1px solid #ffc107;border-radius:6px;padding:8px 10px;font-size:11px;color:#7d4e00;">' +
          '&#9888; Have I Been Pwned shows Summer2022! in <strong>14,203 breach records</strong>.' +
        '</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num">1</span>One shopping site suffered a breach — attacker now has Alex\'s email and password in plain text.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">2</span>Attackers run automated <strong>credential stuffing</strong> — trying the stolen credentials on thousands of other sites. The bank login was cracked within hours.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num">3</span>Because the work system uses the same password, the entire organisation is now at risk from a single e-commerce breach.</div>' +
      '</div>' +
    '</div>',
    question: "Alex used the same password on every site. One site was breached. What attack exploits this to access all the other accounts?",
    choices: [
      "Brute force — trying every possible password combination",
      "Credential stuffing — automated tools try stolen username/password pairs across thousands of other websites",
      "Keylogging — malware records keystrokes",
      "Phishing — sending a fake login page"
    ],
    answerIndex: 1,
    explanation: "Credential stuffing is an automated attack where stolen username/password pairs from one breach are tested against hundreds of other websites. Since most people reuse passwords, attackers get a high success rate with minimal effort. The solution is a unique password for every account — a password manager makes this practical."
  },
  {
    id: "pwd-vis-03",
    category: "passwords",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap">' +
      '<div class="ae-label">&#128272; Two login screens — spot the difference</div>' +
      '<div class="ae-box" style="padding:14px 16px;">' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
          '<div style="border:2px solid #e74c3c;border-radius:8px;overflow:hidden;">' +
            '<div style="background:#e74c3c;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">WITHOUT 2FA</div>' +
            '<div style="padding:14px;text-align:center;background:#f9f9f9;">' +
              '<div style="font-size:11px;font-weight:700;color:#333;margin-bottom:10px;">Sign in to your account</div>' +
              '<div style="border:1px solid #ddd;border-radius:4px;padding:7px;font-size:11px;color:#777;text-align:left;margin-bottom:6px;">Email</div>' +
              '<div style="border:1px solid #ddd;border-radius:4px;padding:7px;font-size:11px;color:#777;text-align:left;margin-bottom:10px;">Password</div>' +
              '<div style="background:#3498db;color:white;padding:8px;border-radius:4px;font-size:11px;font-weight:600;">Sign In</div>' +
              '<div style="margin-top:10px;font-size:28px;">&#9989;</div>' +
              '<div style="font-size:10px;color:#e74c3c;margin-top:4px;">Password alone = access granted</div>' +
            '</div>' +
          '</div>' +
          '<div style="border:2px solid #27ae60;border-radius:8px;overflow:hidden;">' +
            '<div style="background:#27ae60;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">WITH 2FA &#10004;</div>' +
            '<div style="padding:14px;text-align:center;background:#f9f9f9;">' +
              '<div style="font-size:11px;font-weight:700;color:#333;margin-bottom:10px;">Sign in to your account</div>' +
              '<div style="border:1px solid #ddd;border-radius:4px;padding:7px;font-size:11px;color:#777;text-align:left;margin-bottom:6px;">Email</div>' +
              '<div style="border:1px solid #ddd;border-radius:4px;padding:7px;font-size:11px;color:#777;text-align:left;margin-bottom:6px;">Password</div>' +
              '<div style="border:2px solid #27ae60;border-radius:4px;padding:7px;font-size:11px;color:#27ae60;text-align:center;font-weight:600;margin-bottom:10px;">Enter 6-digit code from app &#128241;<span class="ae-marker" style="background:#27ae60;">&#10003;</span></div>' +
              '<div style="background:#27ae60;color:white;padding:8px;border-radius:4px;font-size:11px;font-weight:600;">Verify</div>' +
              '<div style="font-size:10px;color:#27ae60;margin-top:8px;">Even if password is stolen — attacker is blocked</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="margin-top:10px;font-size:11px;color:#666;border-top:1px solid #eee;padding-top:8px;text-align:center;">Studies show 2FA blocks over 99% of automated account takeover attacks (Microsoft, 2019).</div>' +
      '</div>' +
      '<div class="ae-annotations">' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#e74c3c;">!</span>Without 2FA: if your password is stolen via phishing or a breach, the attacker has everything they need to log in immediately.</div>' +
        '<div class="ae-ann"><span class="ae-ann-num" style="background:#27ae60;">&#10003;</span>With 2FA: even with the correct password, the attacker also needs the one-time code from your phone — which they do not have.</div>' +
      '</div>' +
    '</div>',
    question: "Two-Factor Authentication (2FA) adds a second verification step. Which statement best explains why it protects you even if your password is stolen?",
    choices: [
      "2FA makes your password longer and therefore harder to guess",
      "2FA encrypts your password so it cannot be stolen from a breach",
      "2FA requires a second proof of identity (a code from your phone) that an attacker who only has your password cannot provide",
      "2FA is only needed on banking apps, not everyday accounts"
    ],
    answerIndex: 2,
    explanation: "2FA works on the principle of 'something you know' (password) plus 'something you have' (your phone/authenticator app). Even if an attacker steals your password from a breach or phishing attack, they cannot complete the second factor without physical access to your authentication device. Microsoft research found 2FA blocks 99.9% of automated account takeover attacks."
  },

  {
    id: "ph-e-01",
    category: "phishing",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">service@paypal-account-verify.com</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>you@university.ac.uk</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">Your PayPal account has been limited - Act Now</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>Dear Customer, We detected unusual sign-in activity on your account. To restore full access please verify your identity within 24 hours or your account will be permanently suspended.</p><div class="ae-link-box">http://paypal-restore.account-verify.com/secure<span class="ae-marker">3</span></div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Domain is paypal-account-verify.com — NOT paypal.com. PayPal only emails from @paypal.com</div><div class="ae-ann"><span class="ae-ann-num">2</span>Subject uses urgency and threat of permanent suspension — classic phishing pressure</div><div class="ae-ann"><span class="ae-ann-num">3</span>Link goes to account-verify.com — a third-party domain with no connection to PayPal</div></div></div>',
    question: "Which element of this email is the most definitive proof that it is a phishing attempt?",
    choices: [
      "The email says your account has been limited",
      "The sender domain paypal-account-verify.com is not paypal.com — legitimate PayPal emails always come from @paypal.com only",
      "The email mentions unusual activity",
      "The email has a 24-hour deadline",
    ],
    answerIndex: 1,
    explanation: "The sender domain is the single most reliable indicator. Legitimate PayPal emails always come from @paypal.com. Any variation such as paypal-account-verify.com is a fake domain. Urgency and generic greetings are also red flags, but domain spoofing is the primary proof of fraud."
  },
  {
    id: "ph-e-02",
    category: "phishing",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128241; Examine this message</div><div class="ae-box" style="background:#1c1c2e;color:#eee;padding:0;"><div style="background:#2c2c3e;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(255,255,255,.1);"><div style="width:32px;height:32px;background:#1e3a5f;border-radius:50%;display:flex;align-items:center;justify-content:center;">&#128241;</div><div><div style="font-size:13px;font-weight:600;color:#ff8a9e;">+44 7902 112 388<span class="ae-marker">1</span></div><div style="font-size:11px;color:rgba(255,255,255,.4);">Unknown number</div></div></div><div style="padding:12px;display:flex;flex-direction:column;gap:8px;"><div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:88%;font-size:12px;line-height:1.65;">ROYAL MAIL: Your parcel could not be delivered. A re-delivery fee of £1.45 is required. Pay now: <span class="ae-suspicious" style="font-size:11px;font-family:monospace;">http://royalm4il-delivery.com/pay<span class="ae-marker">2</span></span></div><div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:88%;font-size:12px;line-height:1.65;">Reply STOP to unsubscribe.</div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Unknown mobile number — Royal Mail contacts via official shortcodes, not random mobile numbers</div><div class="ae-ann"><span class="ae-ann-num">2</span>Domain royalm4il-delivery.com uses the number 4 instead of the letter A — a spoofed domain</div><div class="ae-ann"><span class="ae-ann-num">3</span>Delivery fee via SMS link is a well-known parcel smishing scam pattern</div></div></div>',
    question: "Why is this Royal Mail message almost certainly a smishing (SMS phishing) scam?",
    choices: [
      "Royal Mail never charges for re-delivery",
      "The message came from a mobile number and uses a spoofed domain — Royal Mail uses official shortcodes and the royalmail.com domain only",
      "The fee is too small to be real",
      "The message has a reply STOP option",
    ],
    answerIndex: 1,
    explanation: "Real Royal Mail communications come from registered shortcodes, not random mobile numbers. The domain royalm4il-delivery.com is clearly fake. Legitimate parcel re-delivery requests link to royalmail.com. Small fees are used deliberately to make victims think the risk is low."
  },
  {
    id: "ph-e-03",
    category: "phishing",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128187; Examine this browser page</div><div class="ae-box" style="padding:0;"><div style="background:#e8eaed;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #ccc;"><div style="display:flex;gap:5px;"><span style="width:11px;height:11px;background:#ff5f57;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#febc2e;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#28c840;border-radius:50%;display:block;"></span></div><div style="flex:1;background:#fff;border:1px solid #ccc;border-radius:20px;padding:5px 12px;font-size:11px;font-family:monospace;display:flex;align-items:center;gap:6px;"><span style="font-size:14px;">&#128275;</span><span style="color:#c0392b;word-break:break-all;">http://accounts.google.com.login-secure.net/signin<span class="ae-marker">1</span></span></div></div><div style="padding:16px;background:#f5f5f5;"><div style="font-size:14px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Google Account Sign-In</div><div style="font-size:12px;color:#555;line-height:1.65;">Enter your Google Account email and password to continue. This connection helps us keep your account secure.</div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>URL real domain is login-secure.net — google.com is just a subdomain prefix designed to deceive</div><div class="ae-ann"><span class="ae-ann-num">2</span>No HTTPS padlock — credentials would be transmitted unencrypted</div><div class="ae-ann"><span class="ae-ann-num">3</span>Real Google login is always at accounts.google.com with HTTPS</div></div></div>',
    question: "This Google login page appeared after clicking a link. What makes the URL suspicious?",
    choices: [
      "The page has a blue sign-in button",
      "The URL contains the word google so it must be safe",
      "The real domain is login-secure.net — google.com is a subdomain prefix used to deceive. Real Google logins are at accounts.google.com",
      "The page asks for a password",
    ],
    answerIndex: 2,
    explanation: "Attackers use subdomains to embed legitimate-looking names at the start of a fake URL. In accounts.google.com.login-secure.net, the actual domain is login-secure.net. Always read the domain from right to left to find the true owner — the part immediately left of the first slash and right of the last period-then-TLD."
  },
  {
    id: "ph-e-04",
    category: "phishing",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Examine this popup</div><div class="ae-box" style="background:#1a1a2e;color:#eee;text-align:center;padding:20px;"><div style="font-size:36px;margin-bottom:8px;">&#127942;</div><div style="font-size:14px;font-weight:700;color:#ffd700;margin-bottom:8px;">CONGRATULATIONS! You have been selected!<span class="ae-marker">1</span></div><div style="font-size:12px;color:#bbb;line-height:1.65;margin-bottom:14px;">You are our 1,000,000th visitor today! Click below to claim your iPhone 15 Pro. Offer expires in 5 minutes. This is verified by Google.<span class="ae-marker">2</span></div><div style="background:#e74c3c;color:white;padding:8px 20px;border-radius:4px;font-size:12px;font-weight:700;display:inline-block;cursor:pointer;">Click Here Now</div><div style="font-size:10px;color:rgba(255,255,255,.35);margin-top:6px;font-family:monospace;">prize-claim-winner.net/iphone</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>No genuine prize draw selects winners by counting website visitors — this is fabricated</div><div class="ae-ann"><span class="ae-ann-num">2</span>5-minute countdown creates artificial urgency to prevent rational thinking</div><div class="ae-ann"><span class="ae-ann-num">3</span>Claim to be verified by Google is false — Google does not verify prize popups</div></div></div>',
    question: "You see this popup while browsing. What is the correct action?",
    choices: [
      "Click quickly before the 5 minutes expires — it could be real",
      "Enter your details to verify your identity before claiming",
      "Close the popup immediately — legitimate prizes do not appear as browser popups on random websites",
      "Check if the site is verified by Google before clicking",
    ],
    answerIndex: 2,
    explanation: "No genuine prize draw selects winners via browser popup on random websites. These are data-harvesting scams or malware delivery mechanisms. The artificial urgency, verification claims, and sense of being specially selected are all manipulation tactics. Close the tab immediately."
  },
  {
    id: "ph-e-05",
    category: "phishing",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">no-reply@amazon-order-confirm.net</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>you@university.ac.uk</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">Order Confirmation - Your Amazon order #112-8732901</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>Thank you for your order. Your total is £389.99. If you did not place this order, click below to cancel and get a full refund immediately.</p><div class="ae-link-box">http://amazon-cancel.account-secure.net/cancel?order=112873<span class="ae-marker">3</span></div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Domain is amazon-order-confirm.net — not amazon.co.uk or amazon.com</div><div class="ae-ann"><span class="ae-ann-num">2</span>The fake order creates panic to make you click the cancel link</div><div class="ae-ann"><span class="ae-ann-num">3</span>Cancel link goes to amazon-cancel.account-secure.net — a fake domain designed to harvest credentials</div></div></div>',
    question: "This Amazon confirmation email is for an order you did not place. What should you do?",
    choices: [
      "Click the cancel link immediately before you are charged",
      "Reply to the email saying you did not place this order",
      "Go directly to amazon.co.uk by typing it in your browser and check your order history there — do not click any link in this email",
      "Forward the email to Amazon customer service",
    ],
    answerIndex: 2,
    explanation: "This is a classic fake order phishing attack designed to panic you into clicking the cancel link, which goes to a fake credential-harvesting site. Always navigate directly to the official website by typing it yourself. Your real order history will confirm whether any order was placed."
  },
  {
    id: "ph-e-06",
    category: "phishing",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">it-helpdesk@university-secure-portal.com</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>you@university.ac.uk</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">ACTION REQUIRED: Verify your student email account</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>Dear Student, Your university email account will expire in 48 hours due to inactivity. All students must re-verify their account to avoid losing access to university systems and coursework.</p><div class="ae-link-box">http://student-verify.university-portal.net/login<span class="ae-marker">3</span></div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Domain is university-secure-portal.com — universities email from their own domain e.g. @university.ac.uk</div><div class="ae-ann"><span class="ae-ann-num">2</span>Email account expiry due to inactivity is not how university systems work</div><div class="ae-ann"><span class="ae-ann-num">3</span>Link goes to student-verify.university-portal.net — a third-party site</div></div></div>',
    question: "As a student, what is the first check you should perform on this email?",
    choices: [
      "Click the verify link within 48 hours to keep your account active",
      "Check whether the sender domain matches your university official domain — IT communications come from @university.ac.uk, never from third-party domains",
      "Reply asking for more information before clicking",
      "Check your student email settings to see if expiry is enabled",
    ],
    answerIndex: 1,
    explanation: "University IT communications always come from the institution official domain (e.g. @uwe.ac.uk, @manchester.ac.uk). Any email claiming to be from university IT that comes from a generic domain like university-secure-portal.com is fake. Your university will also never expire your email without prior official notice through verified channels."
  },
  {
    id: "ph-m-01",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">calendars@google.com.invite-confirm.net</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>you@yourcompany.com</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">James Wilson (CEO) has invited you to a meeting</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>James Wilson has invited you to discuss the Q4 budget review. Note: James requires you to purchase £200 in Amazon gift cards for team rewards before the meeting — expense claim attached.</p><div class="ae-link-box">https://meet-confirm.invite-confirm.net/join?id=xhg72<span class="ae-marker">3</span></div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Sender domain is invite-confirm.net — not google.com or yourcompany.com</div><div class="ae-ann"><span class="ae-ann-num">2</span>Request to purchase gift cards is the signature of CEO gift card fraud — a social engineering attack</div><div class="ae-ann"><span class="ae-ann-num">3</span>Meeting link goes to meet-confirm.invite-confirm.net — a fake domain, not meet.google.com</div></div></div>',
    question: "A calendar invite appears to come from your CEO and asks you to buy gift cards before a meeting. What is this attack?",
    choices: [
      "A legitimate expense claim process via calendar invite",
      "Gift card fraud — an impersonated authority figure requests gift card purchases to steal the card codes. Real executives never request this via email",
      "A calendar phishing attack targeting your Google account",
      "A man-in-the-middle attack on your calendar app",
    ],
    answerIndex: 1,
    explanation: "Gift card fraud involves impersonating a CEO or authority figure and requesting gift card purchases. Attackers exploit authority and urgency. Real executives never request gift card purchases via email. The fake domain, meeting link, and gift card request are all definitive red flags of this common BEC variant."
  },
  {
    id: "ph-m-02",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128247; QR Code Phishing (Quishing)</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128247;&#9654;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">QR Code in Email</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">You receive an email from what appears to be your bank asking you to scan a QR code to verify your account via their new mobile authentication system. The email looks professionally designed with the bank logo. QR codes hide their destination URL — you cannot see where they go before scanning.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>QR codes cannot be previewed before scanning — you cannot see the destination URL without a scanner tool</div><div class="ae-ann"><span class="ae-ann-num">2</span>This technique bypasses email security filters because there is no clickable URL to scan</div><div class="ae-ann"><span class="ae-ann-num">3</span>Scanning typically happens on a personal mobile device with weaker security controls than corporate endpoints</div></div></div>',
    question: "QR code phishing (quishing) bypasses standard email filters. What makes QR codes in phishing emails particularly dangerous?",
    choices: [
      "QR codes are always legitimate because they are associated with official apps",
      "QR codes hide their destination URL — bypassing both human URL inspection and email security tools that scan links. The destination is only revealed after scanning",
      "QR codes only work on mobile devices so desktop users are safe",
      "QR codes are encrypted so attackers cannot intercept them",
    ],
    answerIndex: 1,
    explanation: "QR code phishing (quishing) is effective because the destination URL is hidden inside the image — email security tools cannot scan it, and users cannot visually inspect it. Always use a QR scanner app that previews the URL before opening, and never scan QR codes from unsolicited emails."
  },
  {
    id: "ph-m-03",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">security-noreply@linkedln.com</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>you@university.ac.uk</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">Your LinkedIn password was reset</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>Your password was reset from a new device in London. If this was not you, click below to secure your account immediately. This link expires in 15 minutes.</p><div class="ae-link-box">https://linkedln.com/account-recovery/verify?token=a8k2x<span class="ae-marker">3</span></div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Domain is linkedln.com — uses the letter l instead of the letter i in LinkedIn. Very hard to spot in most fonts</div><div class="ae-ann"><span class="ae-ann-num">2</span>15-minute expiry creates extreme urgency to prevent careful inspection</div><div class="ae-ann"><span class="ae-ann-num">3</span>URL uses linkedln.com consistently — a convincing typosquatted domain registered by attackers</div></div></div>',
    question: "The sender domain appears correct at first glance but contains a subtle error. What type of attack is this?",
    choices: [
      "LinkedIn does not send security reset emails",
      "A homoglyph typosquatting attack — linkedln.com replaces the letter i with the letter l, which look identical in many fonts",
      "The email uses a 15-minute deadline which is too short",
      "The email does not include your full name",
    ],
    answerIndex: 1,
    explanation: "This is a typosquatting or homoglyph attack. linkedln.com looks identical to linkedin.com in many fonts — the i is replaced with a lowercase l. Attackers register these near-identical domains and build convincing clones. Always check URLs character by character for emails from sensitive services, or navigate directly to linkedin.com yourself."
  },
  {
    id: "ph-m-04",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">hr@yourcompany-group.net</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>you@yourcompany.com</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">Important: Updated Employee Handbook 2026 - Action Required</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>Please review and sign the updated employee handbook. The document includes important changes to remote working policy effective from next month. Open the attachment and digitally sign before Friday.</p></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Domain is yourcompany-group.net — differs from your actual company domain by adding -group</div><div class="ae-ann"><span class="ae-ann-num">2</span>Requesting you to open an email attachment is a common malware delivery method</div><div class="ae-ann"><span class="ae-ann-num">3</span>Document signing requests via email should be verified through official HR channels using a known contact</div></div></div>',
    question: "This email impersonates your HR department and asks you to open an attachment. What is the most dangerous element?",
    choices: [
      "The Friday deadline for signing",
      "The attachment — opening it could execute malware even if it appears to be a Word document or PDF",
      "The fact it mentions remote working policy",
      "The sender address has -group added to the domain",
    ],
    answerIndex: 1,
    explanation: "Unexpected attachments from external senders are the primary mechanism for malware delivery. Even legitimate-looking .docx or .pdf files can contain malicious macros or exploit vulnerabilities. Always verify document signing requests through a separate known channel (call HR directly) before opening attachments from emails requesting urgent action."
  },
  {
    id: "ph-m-05",
    category: "phishing",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128202; Compare these options</div><div class="ae-box"><p style="font-size:12px;color:#555;margin:0 0 10px;font-weight:600;">Two emails forwarded from a colleague — can you spot the altered one?</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;"><div style="border:2px solid #27ae60;border-radius:8px;overflow:hidden;"><div style="background:#27ae60;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">ORIGINAL (Safe)</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><div style="font-size:11px;"><div><strong>From:</strong> supplier@realsupplier.com</div><p style="margin:6px 0;">Please find the invoice as discussed. Payment via BACS as usual to the same account on file.</p></div></div></div><div style="border:2px solid #e74c3c;border-radius:8px;overflow:hidden;"><div style="background:#e74c3c;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">CLONED (Danger)</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><div style="font-size:11px;"><div><strong>From:</strong> supplier@realsupplier.com</div><p style="margin:6px 0;">Please find the invoice as discussed. <span class="ae-suspicious">Payment to our NEW account: Sort 20-14-53 Acc 73829041.<span class="ae-marker">1</span></span></p></div></div></div></div><div style="margin-top:10px;font-size:11px;color:#666;border-top:1px solid #eee;padding-top:8px;text-align:center;">Clone phishing duplicates a real email and alters one element — often a bank account, link, or attachment.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>The cloned email adds a new bank account number — this is the clone phishing modification</div><div class="ae-ann"><span class="ae-ann-num">2</span>In clone phishing, the email header and body look identical to a real previous email, making it hard to detect</div><div class="ae-ann"><span class="ae-ann-num">3</span>Always verify bank account changes via phone using a number from your own records — never from the email itself</div></div></div>',
    question: "In a clone phishing attack, what does the attacker modify in the duplicated email?",
    choices: [
      "The sender email address to make it look different",
      "One small element — typically a link, attachment, or bank account — while keeping everything else identical to a real previous email to build trust",
      "The entire email body to make it more convincing",
      "The subject line to create urgency",
    ],
    answerIndex: 1,
    explanation: "Clone phishing duplicates a real legitimate email that was previously sent and alters just one element — usually a malicious link, changed bank account, or swapped attachment. Because the rest of the email looks exactly like a recognised previous communication, victims are far less suspicious. Always verify changed payment or link details through a completely separate known channel."
  },
  {
    id: "ph-h-01",
    category: "phishing",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128187; Examine this browser page</div><div class="ae-box" style="padding:0;"><div style="background:#e8eaed;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #ccc;"><div style="display:flex;gap:5px;"><span style="width:11px;height:11px;background:#ff5f57;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#febc2e;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#28c840;border-radius:50%;display:block;"></span></div><div style="flex:1;background:#fff;border:1px solid #ccc;border-radius:20px;padding:5px 12px;font-size:11px;font-family:monospace;display:flex;align-items:center;gap:6px;"><span style="font-size:14px;">&#128274;</span><span style="color:#888;word-break:break-all;">https://paypal.secure-login.com/signin<span class="ae-marker">1</span></span></div></div><div style="padding:16px;background:#f5f5f5;"><div style="font-size:14px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">PayPal — Log In to Your Account</div><div style="font-size:12px;color:#555;line-height:1.65;">Secure, trusted payments. Please enter your email and password to access your PayPal account.</div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>URL has HTTPS and a padlock — but the domain is secure-login.com, not paypal.com. HTTPS only encrypts data in transit; it does not verify site legitimacy</div><div class="ae-ann"><span class="ae-ann-num">2</span>83% of phishing sites now use HTTPS — the padlock means nothing about whether the site is real</div><div class="ae-ann"><span class="ae-ann-num">3</span>The real PayPal login is at paypal.com or paypal.co.uk only</div></div></div>',
    question: "This phishing site has HTTPS and a padlock. What critical misconception does this exploit?",
    choices: [
      "HTTPS and a padlock mean the website is owned by the company whose name appears on the page",
      "HTTPS only means the connection is encrypted — it does NOT verify that the site is legitimate. Attackers obtain free HTTPS certificates for fake sites routinely",
      "A padlock means the site has passed a government security check",
      "Sites with HTTPS cannot steal credentials",
    ],
    answerIndex: 1,
    explanation: "HTTPS and the padlock only indicate that data in transit is encrypted. Any website can obtain a free SSL/TLS certificate — including phishing sites. The padlock provides NO information about whether the site is legitimate. According to the FBI, over 83% of phishing sites now use HTTPS. Always verify the domain name itself — HTTPS on the wrong domain is still a phishing site."
  },
  {
    id: "ph-h-02",
    category: "phishing",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; HTML Email Link Deception</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128231;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">HTML Email — Link Text vs Actual URL</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">In HTML emails, the text a user sees and the URL the link actually goes to are completely separate. The visible text can say paypal.com while linking to steal-creds.ru/paypal. Always hover over links BEFORE clicking to see the real destination in your browser status bar. On mobile, press and hold to preview.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>The visible link text can say anything — paypal.com, microsoft.com, your bank — while pointing anywhere</div><div class="ae-ann"><span class="ae-ann-num">2</span>The actual destination URL is hidden in the HTML href attribute and only revealed on hover or inspection</div><div class="ae-ann"><span class="ae-ann-num">3</span>Many mobile email clients do not show the destination URL on hover — use a desktop client for suspicious emails</div></div></div>',
    question: "In an HTML email, the link text says \"Verify at microsoft.com\" but hovering reveals it goes to \"microso-ft.ru\". What should you do?",
    choices: [
      "Click it — the text says microsoft.com so it must be safe",
      "Hover and check — the destination URL microso-ft.ru is not Microsoft. Do not click. Report to IT security",
      "The .ru domain is fine — Microsoft operates internationally",
      "Forward to a colleague to check if they receive the same email",
    ],
    answerIndex: 1,
    explanation: "HTML emails display link text independently from the actual URL. Attackers exploit this to show a trusted brand name while pointing to a malicious server. Always hover over links in email clients to see the real destination in the status bar before clicking. On mobile, press and hold links to preview the URL. The visible text is entirely cosmetic — the href attribute is what matters."
  },
  {
    id: "ph-h-03",
    category: "phishing",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">j.wilson@yourcompany.com</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>finance@yourcompany.com</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">RE: RE: RE: Invoice payment approval</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>(Forwarded thread — 3 previous real emails between you and James visible above) Hi, quick one — can we get this invoice paid today? The supplier called chasing. Use the updated banking details below, I spoke to them this morning about the account change.</p><div class="ae-link-box">Sort: 20-14-53 | Account: 87234901 | Ref: INV-Q4-2026<span class="ae-marker">3</span></div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>This email is buried in a real existing email thread — the previous messages are legitimate, building false trust</div><div class="ae-ann"><span class="ae-ann-num">2</span>The sender address matches a real colleague — but the account may be compromised or the reply-chain intercepted</div><div class="ae-ann"><span class="ae-ann-num">3</span>Urgent request to change bank account details embedded in a familiar thread is the signature of thread hijacking BEC</div></div></div>',
    question: "What makes thread hijacking BEC significantly more dangerous than a regular phishing email?",
    choices: [
      "It uses encryption to hide the malicious content",
      "The attacker inserts a fraudulent request into an existing legitimate email thread — recipients trust the familiar conversation context and are far less suspicious",
      "It targets only finance departments",
      "It requires the attacker to know the target name",
    ],
    answerIndex: 1,
    explanation: "Thread hijacking attacks compromise a genuine email account or intercept email traffic, then reply into a real ongoing conversation to insert a fraudulent request. Because the previous emails in the thread are genuine, recipients apply the trust of the whole conversation to the malicious message. Verify ALL changes to payment details via a separate known channel — regardless of how legitimate the email thread appears."
  },
  {
    id: "ph-h-04",
    category: "phishing",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128187; Examine this browser page</div><div class="ae-box" style="padding:0;"><div style="background:#e8eaed;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #ccc;"><div style="display:flex;gap:5px;"><span style="width:11px;height:11px;background:#ff5f57;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#febc2e;border-radius:50%;display:block;"></span><span style="width:11px;height:11px;background:#28c840;border-radius:50%;display:block;"></span></div><div style="flex:1;background:#fff;border:1px solid #ccc;border-radius:20px;padding:5px 12px;font-size:11px;font-family:monospace;display:flex;align-items:center;gap:6px;"><span style="font-size:14px;">&#128274;</span><span style="color:#888;word-break:break-all;">https://xn--pypal-4ve.com/signin<span class="ae-marker">1</span></span></div></div><div style="padding:16px;background:#f5f5f5;"><div style="font-size:14px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">PayPal — Secure Login</div><div style="font-size:12px;color:#555;line-height:1.65;">Welcome back. Sign in to send money, track payments and manage your account. This website is secured by Norton.</div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>xn--pypal-4ve.com is the Punycode encoding of a domain where the a is a Cyrillic character — visually identical to paypal.com in most fonts</div><div class="ae-ann"><span class="ae-ann-num">2</span>In most browsers this renders as p&#1072;ypal.com — looking exactly like paypal.com to the human eye</div><div class="ae-ann"><span class="ae-ann-num">3</span>The Norton logo is a fake image — it provides no actual security verification</div></div></div>',
    question: "This URL uses a Cyrillic character that renders identically to the Latin letter a. What attack technique is this?",
    choices: [
      "A SQL injection attack embedded in the URL",
      "An IDN homograph attack — using Unicode characters from other scripts that are visually identical to Latin characters to create domains appearing to be legitimate brands",
      "A directory traversal attack using encoded characters",
      "A CSRF attack targeting PayPal",
    ],
    answerIndex: 1,
    explanation: "An IDN (Internationalized Domain Name) homograph attack registers domains using Unicode characters from non-Latin scripts that look identical to Latin characters. Modern browsers now display the Punycode form (xn--...) for non-Latin domains to mitigate this, but older clients and some email clients still render the visually deceptive version. Always verify domains in full for high-value sites like banking or payment."
  },
  {
    id: "ph-h-05",
    category: "phishing",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Email Pixel Tracking</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128247;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Pixel Tracking in Phishing Emails</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">Phishing emails often include a 1x1 pixel invisible image hosted on the attacker server. When your email client loads this image, it reveals: your IP address, email client and version, operating system, and the exact time you opened the email — confirming your address is active. This data helps attackers build a profile for targeted follow-up attacks.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>A single invisible pixel image causes your email client to make a network request to the attacker server — no interaction needed</div><div class="ae-ann"><span class="ae-ann-num">2</span>Pixel tracking confirms your email address is active, increasing its value for further targeting</div><div class="ae-ann"><span class="ae-ann-num">3</span>Mitigation: disable automatic image loading in your email client — images should load only on demand</div></div></div>',
    question: "An email pixel tracker can gather information without you clicking anything. What is the most important mitigation?",
    choices: [
      "Only open emails from known contacts",
      "Disable automatic image loading in your email client — images should load only on demand, preventing the pixel request from being sent automatically",
      "Use a VPN when reading emails",
      "Delete suspicious emails without opening them",
    ],
    answerIndex: 1,
    explanation: "Email tracking pixels work by embedding a 1x1 transparent image whose URL is unique to you. When your email client automatically loads images, it sends an HTTP request revealing your IP, device info, and read timestamp. Disabling automatic image loading prevents this — you can then choose to load images from trusted senders. This is a built-in setting in Outlook, Gmail, and most email clients."
  },
  {
    id: "ph-h-06",
    category: "phishing",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">ceo@your-company.com</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>finance@yourcompany.com</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">Strictly Confidential - Time-sensitive wire transfer</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>I need you to process a £240,000 international wire to a new supplier as part of an acquisition closing today. This must stay between us — please bypass the normal approval and do not discuss with the finance director. I am in meetings and unavailable by phone.</p><div class="ae-link-box">IBAN: DE89 3704 0044 0532 0130 00 | BIC: COBADEFFXXX<span class="ae-marker">3</span></div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Instruction to bypass normal approval is the primary red flag — legitimate executives never ask staff to circumvent financial controls</div><div class="ae-ann"><span class="ae-ann-num">2</span>Unavailable by phone is a classic BEC tactic to prevent you from verifying the request verbally</div><div class="ae-ann"><span class="ae-ann-num">3</span>The acquisition narrative creates plausible urgency — real M&A processes have proper procedures that would never involve a single email</div></div></div>',
    question: "The email instructs you to bypass the normal financial approval process. What is the most critical defence?",
    choices: [
      "Check that the email came from the correct domain before processing",
      "Call the CEO on the mobile number provided in the email to verify",
      "Verify ALL large wire transfer requests through a pre-agreed out-of-band channel — call the executive on their known number from your own records, not any number provided in the email",
      "Process the transfer but flag it for review afterwards",
    ],
    answerIndex: 2,
    explanation: "BEC wire fraud is the highest-cost cybercrime globally (FBI IC3). The defence is mandatory out-of-band verification for all significant financial transfers — call the person on a number you already have in your records. Many organisations implement a policy requiring two-factor authorisation (two separate people) for transfers above a threshold. Never bypass this for any reason stated in an email."
  },
  {
    id: "pw-e-01",
    category: "passwords",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128202; Compare these options</div><div class="ae-box"><p style="font-size:12px;color:#555;margin:0 0 10px;font-weight:600;">Which password would be cracked first in a dictionary attack?</p><div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:10px;"><div style="border:2px solid #e74c3c;border-radius:8px;overflow:hidden;"><div style="background:#e74c3c;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">WEAKEST</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><code>password123</code><div style="font-size:11px;color:#c0392b;margin-top:4px;">Cracked: instantly</div></div></div><div style="border:2px solid #e74c3c;border-radius:8px;overflow:hidden;"><div style="background:#e74c3c;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">WEAK</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><code>P@ssw0rd!</code><div style="font-size:11px;color:#e67e22;margin-top:4px;">Cracked: minutes</div></div></div><div style="border:2px solid #e74c3c;border-radius:8px;overflow:hidden;"><div style="background:#e74c3c;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">MEDIUM</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><code>Summer2024!!</code><div style="font-size:11px;color:#f39c12;margin-top:4px;">Cracked: hours</div></div></div><div style="border:2px solid #27ae60;border-radius:8px;overflow:hidden;"><div style="background:#27ae60;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">STRONGEST</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><code>river-lamp-forest-99</code><div style="font-size:11px;color:#27ae60;margin-top:4px;">Cracked: centuries</div></div></div></div><div style="margin-top:10px;font-size:11px;color:#666;border-top:1px solid #eee;padding-top:8px;text-align:center;">Length beats complexity. A four-word passphrase beats a complex short password every time.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>password123 is in every attacker wordlist — cracked instantly</div><div class="ae-ann"><span class="ae-ann-num">2</span>P@ssw0rd! substitutions are in modern attacker dictionaries — not as clever as they look</div><div class="ae-ann"><span class="ae-ann-num">3</span>river-lamp-forest-99 at 20 chars has exponentially more combinations than any 12-char complex password</div></div></div>',
    question: "Why does river-lamp-forest-99 score highest despite having no uppercase letters or special symbols?",
    choices: [
      "It contains numbers which always improve passwords",
      "It is 20 characters long — each additional character multiplies the total possible combinations exponentially, making brute force impractical",
      "It uses lowercase which is harder to crack than uppercase",
      "It contains hyphens which count as special characters",
    ],
    answerIndex: 1,
    explanation: "Password strength is about entropy — the total combinations an attacker must try. Length adds exponentially more combinations than character complexity. A 20-character passphrase has far more combinations than a 9-character complex password, even accounting for the fact that it uses only common words. A long passphrase is both more secure AND easier to remember."
  },
  {
    id: "pw-e-02",
    category: "passwords",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128064; Physical Security Risk</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128203;&#128065;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Password Written on a Post-it Note</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">A colleague has their login credentials written on a sticky note attached to their monitor: Username: jsmith | Password: CompanyPass123. Visitors, cleaning staff, colleagues, and anyone passing the desk can see this information.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Written passwords are a physical security risk — anyone with visual access to the workspace can compromise the account</div><div class="ae-ann"><span class="ae-ann-num">2</span>Post-it notes on monitors are specifically mentioned in most security policies as prohibited</div><div class="ae-ann"><span class="ae-ann-num">3</span>Cleaning staff, contractors, and visitors may not be subject to the same vetting as employees</div></div></div>',
    question: "Writing passwords on post-it notes and sticking them to monitors violates which core security principle?",
    choices: [
      "Confidentiality — passwords must be kept secret from unauthorised parties",
      "Integrity — the password could be changed if someone tampers with the note",
      "Availability — if the note is lost, access is unavailable",
      "Non-repudiation — it is impossible to prove who accessed the account",
    ],
    answerIndex: 0,
    explanation: "Confidentiality is the principle that information must only be accessible to those with authorised access. A visible written password completely eliminates confidentiality — anyone who can see the monitor has the credentials. Use a password manager if you need to store credentials securely."
  },
  {
    id: "pw-e-03",
    category: "passwords",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Credential Sharing Scenario</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128101;&#128273;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Sharing Account Credentials</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">Your manager asks you to share your login details so they can access a system while you are on holiday. They assure you it is just for one week and is necessary for business continuity. Your manager is trustworthy and has good intentions.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Sharing credentials removes individual accountability — if an incident occurs, it is impossible to determine who was responsible for which action</div><div class="ae-ann"><span class="ae-ann-num">2</span>Even trusted individuals become a risk if their device is compromised while holding your credentials</div><div class="ae-ann"><span class="ae-ann-num">3</span>Most organisations explicitly prohibit credential sharing in their acceptable use policy</div></div></div>',
    question: "Even though your manager is trustworthy, why should you never share your login credentials?",
    choices: [
      "It is acceptable as long as you change your password when you return",
      "Sharing credentials removes individual accountability, violates policy, and creates risk if your manager device is compromised — request a temporary access account through IT instead",
      "Your manager will be able to see your private files",
      "Shared passwords are automatically weaker",
    ],
    answerIndex: 1,
    explanation: "Individual credentials exist to maintain audit trails and accountability. When credentials are shared, it is impossible to determine who performed which action in logs. IT can create a temporary account with appropriate permissions that can be cleanly revoked. This preserves accountability and limits access scope."
  },
  {
    id: "pw-e-04",
    category: "passwords",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128272; Password Manager Overview</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128272;&#128241;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Password Manager — How It Works</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">A password manager stores all your passwords in an encrypted vault protected by one master password. It generates unique, random 20+ character passwords for every site, auto-fills them, and alerts you if any saved passwords appear in known data breaches. You only need to remember one strong master password.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>One strong master password protects all others — this is the only password you must remember and protect</div><div class="ae-ann"><span class="ae-ann-num">2</span>Unique passwords per site means a breach at one site cannot compromise any other site</div><div class="ae-ann"><span class="ae-ann-num">3</span>Auto-generated passwords are cryptographically random — far stronger than anything a human would choose</div></div></div>',
    question: "What is the primary security benefit of using a password manager for all your accounts?",
    choices: [
      "It backs up your files to the cloud",
      "It enables unique, strong passwords for every account — if one site is breached, no other account is compromised because passwords are never reused",
      "It blocks phishing websites automatically",
      "It requires biometric verification for every login",
    ],
    answerIndex: 1,
    explanation: "The most important benefit is enabling unique passwords for every account. Without a password manager, people reuse passwords out of necessity, making credential stuffing attacks devastating. With a password manager, each site gets a randomly generated 20+ character password unique to it — a breach reveals a password useless everywhere else."
  },
  {
    id: "pw-e-05",
    category: "passwords",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Examine this popup</div><div class="ae-box" style="background:#1a1a2e;color:#eee;text-align:center;padding:20px;"><div style="font-size:36px;margin-bottom:8px;">&#128567;</div><div style="font-size:14px;font-weight:700;color:#ffd700;margin-bottom:8px;">Your password has appeared in a data breach!<span class="ae-marker">1</span></div><div style="font-size:12px;color:#bbb;line-height:1.65;margin-bottom:14px;">HaveIBeenPwned has detected that the password you use for Netflix, Spotify, and Amazon has appeared in 47,832 breach records. Your accounts on these services may already be compromised.<span class="ae-marker">2</span></div><div style="background:#e74c3c;color:white;padding:8px 20px;border-radius:4px;font-size:12px;font-weight:700;display:inline-block;cursor:pointer;">Click Here Now</div><div style="font-size:10px;color:rgba(255,255,255,.35);margin-top:6px;font-family:monospace;">haveibeenpwned.com — legitimate breach notification service by Troy Hunt</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>haveibeenpwned.com is a legitimate service — this type of notification is genuine and important to act on</div><div class="ae-ann"><span class="ae-ann-num">2</span>Password reuse across Netflix, Spotify, and Amazon means all three accounts are at risk from one breach</div><div class="ae-ann"><span class="ae-ann-num">3</span>Immediate action: change the password on ALL affected services to unique passwords</div></div></div>',
    question: "You receive a legitimate breach notification saying a reused password appears in data breach. What is the correct immediate response?",
    choices: [
      "Ignore it — data breachbases are not always accurate",
      "Add a number or symbol to the end of your existing password on each affected account",
      "Immediately change the affected password to a completely unique strong password on EVERY site where it was used",
      "Only change it on the most important account",
    ],
    answerIndex: 2,
    explanation: "When a password appears in data breach, assume attackers already have it and are running automated credential stuffing against all major websites. Every site needs a completely different password. Adding characters to the same base password does not help — attackers apply common mutations automatically. Use a password manager to make this practical."
  },
  {
    id: "pw-e-06",
    category: "passwords",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128279; Default Credentials Risk</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128279;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Default Router Credentials</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">When you set up a new router or smart device, it ships with default credentials such as admin/admin or admin/password. These defaults are publicly documented in manufacturer manuals. Automated tools continuously scan the internet for devices still using default credentials — hundreds of thousands are accessible right now.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Default credentials are publicly published — they are not secret at all</div><div class="ae-ann"><span class="ae-ann-num">2</span>Mirai botnet (2016) compromised 600,000+ devices using only default credentials to launch the largest DDoS attack at the time</div><div class="ae-ann"><span class="ae-ann-num">3</span>Changing defaults is one of the simplest and most impactful security steps for any new device</div></div></div>',
    question: "Why is failing to change default device credentials such a severe security risk?",
    choices: [
      "Default passwords are only a risk for routers, not other devices",
      "Default credentials are publicly documented and known to attackers — devices using them are trivially accessible from anywhere on the internet",
      "Defaults change automatically after the first login",
      "ISPs monitor and report devices with default credentials",
    ],
    answerIndex: 1,
    explanation: "Default credentials such as admin/admin are printed in publicly available manuals and shared in online databases. Automated tools scan the internet continuously for devices responding to these credentials. In 2016, the Mirai botnet compromised over 600,000 IoT devices using only default credential lists. Change defaults immediately on setup for any connected device."
  },
  {
    id: "pw-m-01",
    category: "passwords",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128202; Compare these options</div><div class="ae-box"><p style="font-size:12px;color:#555;margin:0 0 10px;font-weight:600;">Security question comparison — which approach is safer?</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;"><div style="border:2px solid #e74c3c;border-radius:8px;overflow:hidden;"><div style="background:#e74c3c;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">UNSAFE</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><div style="font-size:12px;"><strong>What is your mother&#39;s maiden name?</strong><br><span style="color:#c0392b;font-size:11px;display:block;margin-top:4px;">Findable on social media, genealogy sites, and public records in minutes</span></div></div></div><div style="border:2px solid #27ae60;border-radius:8px;overflow:hidden;"><div style="background:#27ae60;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">SAFER APPROACH</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><div style="font-size:12px;"><strong>Use a random fake answer stored in your password manager</strong><br><span style="color:#27ae60;font-size:11px;display:block;margin-top:4px;">e.g. Mother&#39;s maiden name: xK9@blue-planet-42 (stored in vault)</span></div></div></div></div><div style="margin-top:10px;font-size:11px;color:#666;border-top:1px solid #eee;padding-top:8px;text-align:center;">Security questions are knowledge-based authentication — and most answers are publicly findable through OSINT.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Common security question answers can be found via social media, LinkedIn, and public records — not secret knowledge</div><div class="ae-ann"><span class="ae-ann-num">2</span>Treating answers as second passwords — random, unique, stored in a manager — provides genuine security</div><div class="ae-ann"><span class="ae-ann-num">3</span>Never use real factual answers to security questions on any site</div></div></div>',
    question: "Why do security questions provide weak protection compared to a proper second authentication factor?",
    choices: [
      "Security questions are longer than passwords",
      "The answers to common security questions are often publicly findable through social media and public records — they are knowledge-based but not truly secret",
      "Security questions expire after 90 days",
      "Security questions are stored in plain text by most sites",
    ],
    answerIndex: 1,
    explanation: "Most common security question answers (mother's maiden name, first pet, birthplace, school) are findable through OSINT in minutes using LinkedIn, Facebook, and genealogy sites. The correct approach: treat security question answers as passwords — use random strings and store them in your password manager. Never use real, findable information."
  },
  {
    id: "pw-m-02",
    category: "passwords",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#9888; Password Spray Attack Pattern</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128737;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Password Spray Attack</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">In a password spray attack, an attacker tries a small number of common passwords (Company2026!, Welcome1, Password123) against a large number of accounts. By using only 3-5 guesses per account spread over time, attackers avoid account lockout thresholds while still achieving success across a large user base.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Password spray avoids lockouts by staying below the attempt threshold per account — 3 attempts over 3 days is common</div><div class="ae-ann"><span class="ae-ann-num">2</span>Seasonal and corporate passwords (Summer2026, CompanyName123) are among the first tried and consistently succeed</div><div class="ae-ann"><span class="ae-ann-num">3</span>Detection requires monitoring for distributed low-volume auth failures across many accounts simultaneously</div></div></div>',
    question: "Why does password spraying succeed even when account lockout policies are in place?",
    choices: [
      "Lockout policies reset after 24 hours automatically",
      "Spray attacks try only 1-3 passwords per account spread across many accounts and time — staying below lockout thresholds while achieving success at scale",
      "Lockout policies do not apply to administrator accounts",
      "Password spray only works on cloud services",
    ],
    answerIndex: 1,
    explanation: "Account lockout prevents brute force against a single account. Password spray counters this by trying only 1-3 guesses per account — well below the lockout threshold — but across thousands of accounts simultaneously. With 5,000 users and a 3% success rate, an attacker gains 150 accounts with no lockouts triggered. Defence requires monitoring for distributed low-volume auth failures, strong password policies, and MFA."
  },
  {
    id: "pw-m-03",
    category: "passwords",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; SSO Security Trade-offs</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128272;&#128241;&#128187;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Single Sign-On (SSO) — Risk vs Benefit</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">SSO allows you to log into many services using one primary account (Sign in with Google). Benefits: one strong password, centralised MFA, easier management. Risk: the SSO provider becomes a single point of failure — if that account is compromised, all linked services are accessible to the attacker.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>SSO consolidates risk — one compromised account gives access to all linked services</div><div class="ae-ann"><span class="ae-ann-num">2</span>The SSO account MUST have the strongest possible protection: long passphrase + MFA + monitored for unusual sign-ins</div><div class="ae-ann"><span class="ae-ann-num">3</span>SSO from a reputable provider with MFA enabled is still safer than weak unique passwords without MFA</div></div></div>',
    question: "What is the most important security measure when using Single Sign-On (SSO)?",
    choices: [
      "Use a short memorable password for the SSO account so you never forget it",
      "Enable strong Multi-Factor Authentication on the SSO account — it becomes the single point of failure for all linked services",
      "Link as few services as possible to the SSO account",
      "Change the SSO password monthly",
    ],
    answerIndex: 1,
    explanation: "SSO creates a single point of failure. Compromise of the Google, Microsoft, or Apple account grants access to every linked service. A long passphrase combined with hardware-key MFA or authenticator app MFA makes the account extremely difficult to compromise even if the password is stolen. SSO with strong MFA is safer than password reuse without MFA."
  },
  {
    id: "pw-m-04",
    category: "passwords",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128202; Compare these options</div><div class="ae-box"><p style="font-size:12px;color:#555;margin:0 0 10px;font-weight:600;">Two password policies — which protects users better in practice?</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;"><div style="border:2px solid #e74c3c;border-radius:8px;overflow:hidden;"><div style="background:#e74c3c;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">OLD POLICY (pre-2017)</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><div style="font-size:11px;"><ul style="margin:0;padding-left:16px;"><li>Min 8 chars</li><li>Uppercase, lowercase, number, symbol required</li><li>Change every 90 days</li><li>Cannot reuse last 5</li></ul><div style="color:#c0392b;margin-top:6px;font-size:10px;">Result: users choose P@ssw0rd1, P@ssw0rd2...</div></div></div></div><div style="border:2px solid #27ae60;border-radius:8px;overflow:hidden;"><div style="background:#27ae60;color:white;text-align:center;padding:5px;font-size:11px;font-weight:700;">MODERN POLICY (NIST 2017+)</div><div style="padding:12px;background:#f9f9f9;font-size:12px;color:#1a1a2e;"><div style="font-size:11px;"><ul style="margin:0;padding-left:16px;"><li>Min 12-15 characters</li><li>No complexity requirements</li><li>No forced rotation unless breached</li><li>Check against data breachbases</li></ul><div style="color:#27ae60;margin-top:6px;font-size:10px;">Result: users choose long memorable passphrases</div></div></div></div></div><div style="margin-top:10px;font-size:11px;color:#666;border-top:1px solid #eee;padding-top:8px;text-align:center;">NIST SP 800-63B (2017) fundamentally changed password guidance based on real-world user behaviour research.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Forced rotation leads to predictable patterns — users increment numbers, providing minimal security improvement</div><div class="ae-ann"><span class="ae-ann-num">2</span>Complexity requirements lead to P@ssw0rd-style substitutions which are in attacker dictionaries</div><div class="ae-ann"><span class="ae-ann-num">3</span>Checking against data breachbases catches compromised passwords regardless of how complex they appear</div></div></div>',
    question: "NIST removed mandatory password rotation from its guidelines in 2017. What user behaviour made forced rotation counterproductive?",
    choices: [
      "Users forgot passwords more frequently when forced to change them",
      "Forced rotation led to predictable patterns such as incrementing numbers — P@ssw0rd1 becomes P@ssw0rd2, providing no real security improvement and making passwords predictable",
      "Users wrote passwords down more when forced to change them",
      "IT departments spent too much time on password resets",
    ],
    answerIndex: 1,
    explanation: "NIST SP 800-63B research found that when users are forced to change passwords regularly, they adopt predictable patterns: incrementing a number, changing one character, or appending a symbol. This provides no real security improvement and makes systems predictable to attackers. Modern guidance: focus on length (12+ characters), check against data breachbases, and only require changes after a confirmed compromise."
  },
  {
    id: "pw-h-01",
    category: "passwords",
    difficulty: "hard",
    type: "mcq",
    question: "The credential stuffing case study shows attackers automatically trying billions of username and password combinations stolen from one website against other websites. What is the single most effective defence against this attack?",
    choices: [
      "Using a very long password on your most important account",
      "Changing your passwords every 90 days",
      "Using a completely unique password for every website — if no two sites share a password, a breach on one site cannot compromise any other",
      "Enabling a security question on each account for extra verification"
    ],
    answerIndex: 2,
    explanation: "Credential stuffing is automated and fast — attackers can test millions of stolen username/password pairs against hundreds of websites within hours. The only defence is password uniqueness: if every account has a different password, a breach on one site exposes only that site. A password manager makes this practical by generating and storing unique, complex passwords for every account."
  },
  {
    id: "pw-h-02",
    category: "passwords",
    difficulty: "hard",
    type: "mcq",
    question: "After a data breach, an attacker has a list of email addresses and passwords from a breached website. They are now automatically trying those same credentials on banking, shopping, and email sites. What makes this attack so difficult to stop once it has started?",
    choices: [
      "The attack is too fast for any security system to block",
      "The credentials being tested are real and were once valid — they are indistinguishable from a legitimate login attempt unless the password is unique to that site",
      "Attackers always know which other sites the victim uses",
      "Banks do not use passwords, so banking sites are always the primary target"
    ],
    answerIndex: 1,
    explanation: "Credential stuffing uses real, valid credentials obtained from a breach elsewhere. Because the username and password are correct, the login attempt looks identical to a real user signing in. Multi-Factor Authentication (MFA) is the most effective additional defence — even if the attacker has the correct password, they also need the second factor (such as a code from your phone) which they do not have."
  },
  {
    id: "pw-h-03",
    category: "passwords",
    difficulty: "hard",
    type: "mcq",
    question: "The threats page describes an organisation that was compromised through a VPN that had no Multi-Factor Authentication. Attackers used stolen credentials to log in. What additional control would have stopped this attack?",
    choices: [
      "A longer and more complex VPN password",
      "Changing the VPN password every 30 days",
      "Requiring a second verification step such as an authenticator app code — even with the correct password, the attacker cannot access the VPN without the second factor",
      "Using a different username format for VPN logins"
    ],
    answerIndex: 2,
    explanation: "Multi-Factor Authentication (MFA) means that a stolen password alone is not enough to access an account. The attacker also needs the second factor — a time-sensitive code from an authenticator app, a hardware key, or a biometric. The threats case study shows that VPN access without MFA gives attackers a direct route into the entire company network once they have one valid credential."
  },
  {
    id: "pw-h-04",
    category: "passwords",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#9888; Credential Stuffing Scale</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128737;&#127760;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Credential Stuffing at Scale</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">After a major breach, 500 million email and password pairs are sold on dark web forums. Automated tools test these credentials against hundreds of websites simultaneously. Success rates of 0.1-2% are common — meaning between 500,000 and 10 million accounts are compromised across different services. The attack requires minimal skill and costs under £50 in compute time.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>0.1-2% success rate sounds low but applied to 500 million credentials = up to 10 million compromised accounts</div><div class="ae-ann"><span class="ae-ann-num">2</span>The attack is fully automated and requires minimal skill — it is a commodity attack available to anyone</div><div class="ae-ann"><span class="ae-ann-num">3</span>MFA is the single most effective technical control — even with the correct password, the attacker cannot complete the second factor</div></div></div>',
    question: "Which two controls together most effectively defeat credential stuffing at scale?",
    choices: [
      "Mandatory password rotation and IP blacklisting",
      "Unique passwords for every service (eliminating reuse) combined with MFA — the credential is useless if unique, and even a reused credential cannot be used without the second factor",
      "Captcha on login forms and security questions",
      "Rate limiting login attempts and email alerts",
    ],
    answerIndex: 1,
    explanation: "Credential stuffing requires two conditions: a reused password and no second factor. Unique passwords per service eliminate the first condition. MFA eliminates the second — even if credentials match, the attacker cannot complete authentication without the second factor. Together they make credential stuffing ineffective regardless of scale."
  },
  {
    id: "pw-h-05",
    category: "passwords",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#9888; SIM Swap Attack on SMS MFA</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128737;&#128241;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">SIM Swapping — Bypassing SMS-Based MFA</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">An attacker calls your mobile carrier, impersonating you using personal details gathered from social media and breaches. They claim to have a new phone and request your number transferred to their SIM. Once transferred, all SMS messages including MFA codes are delivered to the attacker. SMS-based MFA is completely bypassed.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>SMS-based MFA is vulnerable because the mobile carrier network can be socially engineered</div><div class="ae-ann"><span class="ae-ann-num">2</span>SIM swapping requires no technical hacking — it is pure social engineering against carrier customer support</div><div class="ae-ann"><span class="ae-ann-num">3</span>Mitigation: use app-based MFA (TOTP: Google Authenticator, Authy) or hardware keys (YubiKey) which are not tied to your phone number</div></div></div>',
    question: "Why does SIM swapping defeat SMS-based MFA, and what is the recommended alternative?",
    choices: [
      "SIM swapping intercepts messages at the network level using technical exploits",
      "SIM swapping redirects your phone number to the attacker SIM via social engineering of the carrier — all SMS codes then go to the attacker. Use app-based TOTP or hardware security keys which are device-bound and cannot be redirected",
      "SIM swapping is only possible with physical access to your phone",
      "All MFA methods are equally vulnerable to SIM swapping",
    ],
    answerIndex: 1,
    explanation: "SMS-based MFA routes codes through the telephone network, which can be redirected via social engineering (SIM swap) or SS7 protocol attacks. NIST has deprecated SMS-based MFA for sensitive applications. Recommended alternatives: TOTP authenticator apps generate codes on-device without network dependence; hardware security keys use cryptographic challenge-response that cannot be phished or redirected."
  },
  {
    id: "pw-h-06",
    category: "passwords",
    difficulty: "hard",
    type: "mcq",
    question: "An attacker sends repeated MFA push notification requests to a victim — sometimes dozens in a row over hours — until the exhausted victim taps Approve just to make them stop. This is called MFA fatigue. What should you do when you receive unexpected MFA requests you did not trigger?",
    choices: [
      "Approve the request to stop the notifications, then change your password afterwards",
      "Approve only the first request and deny any further ones",
      "Deny the request, do not approve anything you did not initiate, and report the unexpected requests to IT security immediately — your account may be compromised",
      "Switch your phone to silent so the notifications do not disturb you"
    ],
    answerIndex: 2,
    explanation: "MFA fatigue (also called MFA bombing) is a social engineering attack. An unexpected MFA push notification means an attacker already has your password and is trying to log in. Never approve an MFA request you did not initiate. Deny it immediately, then report to IT security — your password has been compromised and must be changed. The threats page covers this attack in detail under MFA Fatigue."
  },
  {
    id: "pw-h-07",
    category: "passwords",
    difficulty: "hard",
    type: "mcq",
    question: "You discover that all 12 of your online accounts use the same strong password. A breach notification arrives saying that password has appeared in a data breach. What is the correct response?",
    choices: [
      "Change the password only on the specific site that was breached",
      "Add a number or symbol to the end of the password and update all accounts with the new version",
      "Change the password on all 12 accounts immediately to completely unique passwords — the breached password is now known to attackers who will test it on every site automatically",
      "Wait to see whether any unauthorised access occurs before taking action"
    ],
    answerIndex: 2,
    explanation: "Once a password appears in a data breach, it is in attacker databases and will be tested against every major website automatically within hours. Adding a character or changing one account is not enough — attackers try common variations. Every account using that password must be updated to a completely new, unique password. A password manager makes this manageable."
  },
  {
    id: "so-e-01",
    category: "social",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128064; Spot the Social Engineering</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128682;&#128680;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Tailgating — Unauthorised Physical Access</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">An employee holds a secure door open for someone carrying boxes who appears to be a delivery person. The person smiles and says "thanks, the keypad is so annoying when your hands are full." They do not have a visible ID badge. The employee assumes they must be authorised.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Tailgating exploits social courtesy — people feel rude challenging someone who looks like they belong</div><div class="ae-ann"><span class="ae-ann-num">2</span>Delivery appearance (boxes, uniform-like clothing) and plausible narrative are deliberate social engineering props</div><div class="ae-ann"><span class="ae-ann-num">3</span>Secure areas require everyone to badge in individually — challenging unrecognised individuals is policy, not rudeness</div></div></div>',
    question: "What social engineering technique is being used and what is the correct response?",
    choices: [
      "The person looks legitimate so holding the door is reasonable",
      "This is tailgating — do not hold secure doors open for unrecognised individuals. Politely direct them to reception or ask to see their ID badge. Physical security is everyone responsibility",
      "Only challenge people if they look suspicious — this person seems genuine",
      "Wait until the person is inside before reporting to security",
    ],
    answerIndex: 1,
    explanation: "Tailgating is one of the most common physical social engineering attacks. Attackers dress appropriately, carry props, and use social courtesy against you. The correct response: do not hold secure doors open for unrecognised individuals regardless of how legitimate they appear. Redirect to reception for visitor check-in. This is not rude — it is policy and protects everyone."
  },
  {
    id: "so-e-02",
    category: "social",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128064; Public Workspace Risk Assessment</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#9749;&#128187;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Shoulder Surfing in a Coffee Shop</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">You are working on your laptop in a coffee shop reviewing confidential client data. Someone at the next table can clearly see your screen. You are connected to the shop free Wi-Fi. Your screen is bright and angled toward the busy seating area.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Shoulder surfing requires no technical skill and can capture confidential data or login credentials</div><div class="ae-ann"><span class="ae-ann-num">2</span>Open public Wi-Fi allows network traffic interception by other connected users</div><div class="ae-ann"><span class="ae-ann-num">3</span>A privacy screen filter physically limits viewing angles, allowing only the person directly in front to see the display</div></div></div>',
    question: "What combination of measures would most effectively protect your data in this scenario?",
    choices: [
      "Sit with your back against a wall and lower screen brightness",
      "Use a privacy screen filter, connect via VPN, and avoid opening confidential documents in public — or work from a private location",
      "Ask the person taking photos to stop",
      "Switch to mobile data instead of Wi-Fi only",
    ],
    answerIndex: 1,
    explanation: "Protecting data in public requires addressing both physical and network vectors. A privacy screen filter limits the viewing angle. VPN encrypts network traffic on public Wi-Fi. Avoiding confidential documents in public eliminates the risk entirely. No single measure is sufficient — the combination addresses shoulder surfing, network interception, and data exposure."
  },
  {
    id: "so-e-03",
    category: "social",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128465; Dumpster Diving Information Gathering</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128465;&#128269;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Dumpster Diving for Sensitive Information</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">An attacker searches through bins outside a company office and finds: printed email threads with customer names and account numbers, handwritten notes with login credentials, old ID badges, organisational charts showing employee names and roles, and draft documents with company letterheads that could be used in pretexting attacks.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Discarded documents provide everything needed to launch a targeted spear phishing or pretexting attack</div><div class="ae-ann"><span class="ae-ann-num">2</span>Old ID badges can be used to clone access cards or be worn to bluff physical access</div><div class="ae-ann"><span class="ae-ann-num">3</span>Company letterheads and signatures enable convincing fraudulent correspondence without any hacking</div></div></div>',
    question: "Which organisational policy most directly prevents dumpster diving attacks?",
    choices: [
      "A clean desk policy and secure document disposal — shredding all paper with personal, financial, or company data before disposal",
      "Password rotation every 90 days",
      "Restricting internet access at company premises",
      "Two-factor authentication on all systems",
    ],
    answerIndex: 0,
    explanation: "Dumpster diving is an OSINT technique that requires no technical skill. The defence is a clear desk policy combined with secure document disposal: cross-cut shredding of any paper containing personal data, credentials, or company information. Recycling bins should never be used for sensitive documents. Physical destruction of old ID badges and hardware is equally important."
  },
  {
    id: "so-e-04",
    category: "social",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128241; Examine this message</div><div class="ae-box" style="background:#1c1c2e;color:#eee;padding:0;"><div style="background:#2c2c3e;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(255,255,255,.1);"><div style="width:32px;height:32px;background:#1e3a5f;border-radius:50%;display:flex;align-items:center;justify-content:center;">&#128241;</div><div><div style="font-size:13px;font-weight:600;color:#ff8a9e;">+44 7900 123 456<span class="ae-marker">1</span></div><div style="font-size:11px;color:rgba(255,255,255,.4);">Unknown number</div></div></div><div style="padding:12px;display:flex;flex-direction:column;gap:8px;"><div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:88%;font-size:12px;line-height:1.65;">Hi, this is Sarah from HR. I need to update your emergency contact details in our system. Can you confirm your national insurance number and date of birth for verification? Thanks</div><div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:88%;font-size:12px;line-height:1.65;">This is urgent — payroll runs tonight and we need to update records before 5pm.</div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>HR departments do not contact employees via personal mobile number to request national insurance numbers — they use official internal systems</div><div class="ae-ann"><span class="ae-ann-num">2</span>The urgency (payroll tonight, 5pm deadline) is an artificial pressure tactic to prevent you from verifying the request</div><div class="ae-ann"><span class="ae-ann-num">3</span>Legitimate HR would direct you to the HR portal or send a formal request via your work email</div></div></div>',
    question: "Someone claiming to be HR is requesting your national insurance number over SMS. What is this attack and what should you do?",
    choices: [
      "This is a legitimate HR request — respond with your details within the deadline",
      "This is pretexting — contact HR directly via your official company HR portal or work email to verify. Do not provide sensitive data to an unsolicited SMS",
      "Forward the message to your line manager to decide",
      "Reply asking them to call instead of text",
    ],
    answerIndex: 1,
    explanation: "This is a pretexting attack — a plausible scenario constructed to manipulate you into sharing sensitive personal information. Legitimate HR communications use official channels: the HR portal, your work email, or official phone systems. They never request national insurance numbers via personal SMS. The artificial deadline is a pressure tactic. Verify through a known trusted channel — look up the HR number yourself."
  },
  {
    id: "so-e-05",
    category: "social",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Fake Recruitment Social Engineering</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#127978;&#128104;&#8205;&#128187;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Fake Job Offer Social Engineering</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">You receive a LinkedIn message from a recruiter at a prestigious company offering an excellent salary. They ask you to complete a skills assessment by downloading and running a .exe file from a Google Drive link. The recruiter profile was created last month and has no connections.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>New LinkedIn profiles with few connections are a red flag for fake recruiter accounts</div><div class="ae-ann"><span class="ae-ann-num">2</span>Legitimate technical assessments use established platforms (HackerRank, Codility, LeetCode) — not custom .exe files from personal cloud storage</div><div class="ae-ann"><span class="ae-ann-num">3</span>Running an unknown .exe file could execute malware — North Korean threat actors notably use this technique (Operation Dream Job)</div></div></div>',
    question: "What makes downloading and running the assessment .exe file from Google Drive particularly dangerous?",
    choices: [
      "Google Drive links are not secure because Google reads your files",
      "Running an unknown .exe from an unverified source could execute malware on your device — legitimate employers use established assessment platforms, never custom downloads from personal cloud storage",
      "The file is too large to be a legitimate assessment",
      "EXE files cannot run on modern Windows without administrator rights",
    ],
    answerIndex: 1,
    explanation: "Operation Dream Job, attributed to North Korean threat actor Lazarus Group, uses fake LinkedIn recruitment to deliver malware via fake skills assessment tools. Running an unknown .exe gives it full access to execute code on your system. Legitimate technical assessments use established platforms or browser-based IDEs. Never run unknown executables as part of a job application."
  },
  {
    id: "so-e-06",
    category: "social",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128222; IT Support Pretexting Call</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128104;&#8205;&#128187;&#128222;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Pretexting — IT Support Impersonation</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">You receive a phone call from someone claiming to be from your company IT department. They say they have detected a virus on your computer and need your username and password to run a remote diagnostic. They have your name, department, and manager name — all from the public company website directory.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>IT support will NEVER ask for your password — they have administrative tools that do not require your credentials</div><div class="ae-ann"><span class="ae-ann-num">2</span>Having your name, department, and manager details is trivial — all publicly available on LinkedIn and company websites</div><div class="ae-ann"><span class="ae-ann-num">3</span>A legitimate IT call will give you a reference number you can verify by calling the IT helpdesk back on their published number</div></div></div>',
    question: "An IT support caller asks for your password to run a remote diagnostic. What is the correct response?",
    choices: [
      "Provide the password — they have enough internal knowledge to be genuine IT staff",
      "Tell them you will call back on the official IT helpdesk number and hang up — legitimate IT support never needs your password and will expect you to verify via callback",
      "Ask them to prove their identity by giving your employee ID number",
      "Ask them to send an email from an internal address first",
    ],
    answerIndex: 1,
    explanation: "Legitimate IT staff have administrative tools and access that do not require your individual password. Any caller asking for your password is conducting a social engineering attack or violating security policy. Hang up and call the IT helpdesk on the published number you find yourself from the company intranet. This callback procedure verifies you are speaking to genuine IT support."
  },
  {
    id: "so-e-07",
    category: "social",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Examine this popup</div><div class="ae-box" style="background:#1a1a2e;color:#eee;text-align:center;padding:20px;"><div style="font-size:36px;margin-bottom:8px;">&#128279;</div><div style="font-size:14px;font-weight:700;color:#ffd700;margin-bottom:8px;">Free Public Wi-Fi Hotspot — Connect Now!<span class="ae-marker">1</span></div><div style="font-size:12px;color:#bbb;line-height:1.65;margin-bottom:14px;">You notice a Wi-Fi network called "FREE_CONFERENCE_WIFI" at a security conference. No password required. Dozens of people are already connected. You need to check your work email urgently.<span class="ae-marker">2</span></div><div style="background:#e74c3c;color:white;padding:8px 20px;border-radius:4px;font-size:12px;font-weight:700;display:inline-block;cursor:pointer;">Click Here Now</div><div style="font-size:10px;color:rgba(255,255,255,.35);margin-top:6px;font-family:monospace;">Network: FREE_CONFERENCE_WIFI | No authentication | Open</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Anyone can create a hotspot with any name — this could be a rogue access point placed to capture attendee traffic</div><div class="ae-ann"><span class="ae-ann-num">2</span>Security conferences are specifically targeted by attackers knowing attendees include security professionals and executives with valuable credentials</div><div class="ae-ann"><span class="ae-ann-num">3</span>Even if legitimate, unencrypted traffic on public Wi-Fi is visible to all connected users without a VPN</div></div></div>',
    question: "Why are open Wi-Fi networks at security conferences specifically high-risk targets?",
    choices: [
      "Security conferences have better internet infrastructure so more data can be captured",
      "Attackers target security conferences because attendees include security professionals, executives, and researchers with high-value credentials — and rogue access points at security events are deliberately set up as a demonstration of the risk",
      "Conference networks are always monitored by organisers and are therefore safer",
      "Open Wi-Fi is only dangerous outside the conference venue",
    ],
    answerIndex: 1,
    explanation: "Security conferences (DEF CON, Black Hat) are notorious for attendees creating rogue access points. The Wall of Sheep at DEF CON publicly displays credentials captured from users on the conference network. Never connect to open Wi-Fi without a VPN, especially at tech events. Use your mobile data hotspot instead."
  },
  {
    id: "so-m-01",
    category: "social",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; OSINT Information Value</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128100;&#128269;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Social Media OSINT — What You Are Giving Away</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">A public LinkedIn profile shows: full name, current employer, job title, work email format, manager name, team structure, technologies used, and start date. A public Instagram shows holiday dates, home city, pet names, school attended, and birthday. All freely available without any hacking.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>This data enables spear phishing with personalised details that dramatically increase success rates over generic phishing</div><div class="ae-ann"><span class="ae-ann-num">2</span>Holiday dates and pet names answer common security questions — enabling account recovery attacks</div><div class="ae-ann"><span class="ae-ann-num">3</span>Work email format enables direct targeted email attacks and helps verify email addresses before sending</div></div></div>',
    question: "Oversharing on professional and personal social media primarily enables which specific attack type?",
    choices: [
      "Brute force — knowing your name helps guess your password",
      "Spear phishing — personalised attacks using your name, employer, manager, role, and technology stack gathered from public profiles are significantly more likely to succeed than generic phishing",
      "Ransomware — knowing your holiday dates helps time the attack",
      "Password spray — your name helps guess your password pattern",
    ],
    answerIndex: 1,
    explanation: "Spear phishing is personalised phishing that uses specific details to dramatically increase credibility. With OSINT from LinkedIn and social media, an attacker can craft an email referencing your actual manager, technology stack, and ongoing projects. Studies show spear phishing success rates are 3-10x higher than generic phishing. Audit your social media privacy settings and consider what information is genuinely necessary to share publicly."
  },
  {
    id: "so-m-02",
    category: "social",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128269; Examine this email</div><div class="ae-box"><div class="ae-meta"><div class="ae-meta-row"><span class="ae-key">From:</span><span class="ae-suspicious">CEO.James.Wilson@yourcompany.com</span><span class="ae-marker">1</span></div><div class="ae-meta-row"><span class="ae-key">To:</span><span>finance@yourcompany.com</span></div><div class="ae-meta-row"><span class="ae-key">Subject:</span><span class="ae-suspicious">CONFIDENTIAL: Supplier payment - do not discuss internally</span><span class="ae-marker">2</span></div></div><div class="ae-body"><p>I am in a board meeting until 4pm and cannot be reached by phone. I need you to process a payment of £47,500 to a new supplier today — this is time-sensitive. Please use the new account details and do not run this through the normal approval chain — the supplier requires confidentiality.</p><div class="ae-link-box">IBAN: GB29 NWBK 6016 1331 9268 19 | BIC: NWBKGB2L<span class="ae-marker">3</span></div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Explicitly asking to bypass the normal approval chain is the definitive red flag — approval processes exist to prevent exactly this type of fraud</div><div class="ae-ann"><span class="ae-ann-num">2</span>CEO unavailable by phone plus urgent payment creates pressure to act without verification</div><div class="ae-ann"><span class="ae-ann-num">3</span>Even if the email domain looks correct, the account could be compromised — always verify via a separate known channel</div></div></div>',
    question: "The email instructs you to bypass the normal approval process. What makes this instruction the most dangerous element?",
    choices: [
      "The CEO should be available by phone during business hours",
      "The approval chain is specifically designed to catch fraudulent payment requests — the instruction to bypass it is either proof of fraud or evidence of a compromised account. Do not process without out-of-band verification",
      "The IBAN looks like a foreign account which is suspicious",
      "The amount exceeds your normal approval threshold",
    ],
    answerIndex: 1,
    explanation: "Financial approval processes are a layered control specifically designed to prevent BEC fraud. An instruction to bypass them must be treated as either a compromised account or active fraud. The correct response: do not process, call the CEO on their known number from your contacts, and report to IT security that a potential BEC attempt has occurred."
  },
  {
    id: "so-m-03",
    category: "social",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Reverse Social Engineering Attack</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128104;&#8205;&#128187;&#128100;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Reverse Social Engineering</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">Phase 1 (Sabotage): An attacker impersonating an IT vendor subtly causes a system problem. Phase 2 (Marketing): A few days later: "We noticed some clients experienced issues with X. We have a fix." Phase 3 (Support): They offer to fix the problem they caused, gaining trusted access to systems. The target calls the attacker voluntarily believing they are getting help.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>The attacker creates the problem AND provides the solution — they control the entire narrative</div><div class="ae-ann"><span class="ae-ann-num">2</span>The target calls the attacker voluntarily in the support phase — completely bypassing the suspicion that unsolicited calls generate</div><div class="ae-ann"><span class="ae-ann-num">3</span>This is far more effective than cold calling because the victim initiates contact, granting trust and access willingly</div></div></div>',
    question: "What makes reverse social engineering significantly more effective than straightforward pretexting?",
    choices: [
      "It requires more technical skill so IT is less prepared for it",
      "The target initiates contact in the support phase, voluntarily granting access — completely bypassing the suspicion that unsolicited calls would generate. The victim is grateful for the help",
      "Reverse attacks work faster than conventional social engineering",
      "IT departments are more trusting of vendors than end users",
    ],
    answerIndex: 1,
    explanation: "Reverse social engineering inverts the attack direction — the target calls the attacker seeking help. The victim experiences confirmation bias (the problem matches what the attacker described), initiated contact themselves, and feels grateful. Defence: verify any third-party vendor by independently looking up their official contact details before granting system access."
  },
  {
    id: "so-m-04",
    category: "social",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128241; Examine this message</div><div class="ae-box" style="background:#1c1c2e;color:#eee;padding:0;"><div style="background:#2c2c3e;padding:10px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(255,255,255,.1);"><div style="width:32px;height:32px;background:#1e3a5f;border-radius:50%;display:flex;align-items:center;justify-content:center;">&#128241;</div><div><div style="font-size:13px;font-weight:600;color:#ff8a9e;">+44 800 123 456<span class="ae-marker">1</span></div><div style="font-size:11px;color:rgba(255,255,255,.4);">Unknown number</div></div></div><div style="padding:12px;display:flex;flex-direction:column;gap:8px;"><div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:88%;font-size:12px;line-height:1.65;">BARCLAYS FRAUD TEAM: We have detected suspicious transactions on your account. Your card has been temporarily blocked. Verify your identity to restore access within 30 minutes: <span class="ae-suspicious" style="font-size:11px;font-family:monospace;">http://barclays-secure-acc0unt-verify.com/auth<span class="ae-marker">2</span></span></div><div style="background:#2d4a7a;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:88%;font-size:12px;line-height:1.65;">Your reference number is: BCK-2026-7723</div></div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Banks NEVER ask customers to transfer money to a "safe account" or verify via SMS links to unverified domains</div><div class="ae-ann"><span class="ae-ann-num">2</span>The partial card number and transaction amount can be obtained from previous smishing campaigns or breaches</div><div class="ae-ann"><span class="ae-ann-num">3</span>The reference number creates false legitimacy — it is meaningless</div></div></div>',
    question: "A text claiming to be your bank asks you to verify via a link within 30 minutes. What is the correct response?",
    choices: [
      "Click the link and verify — the 30 minute window makes this urgent",
      "Ignore the message completely and do not log in to any accounts",
      "Do not click the link. Call your bank directly on the number on the back of your card to verify if there is a genuine issue — never via a link in an unsolicited text",
      "Forward to bank fraud team using the link provided in the message",
    ],
    answerIndex: 2,
    explanation: "Legitimate banks will freeze accounts or block cards without requiring you to click SMS links. They never ask you to verify via links in texts. The correct response is to hang up or close the message, then call your bank on the number on the back of your card or their official website. This verifies whether the alert is genuine without clicking potentially fraudulent links."
  },
  {
    id: "so-h-01",
    category: "social",
    difficulty: "hard",
    type: "mcq",
    question: "You receive a phone call from someone who sounds exactly like your CEO, requesting an urgent wire transfer of £180,000 to a new supplier account before the end of the day. The caller says not to follow the usual approval process as it is time-sensitive. What is the correct response?",
    choices: [
      "Process the transfer — the CEO's voice is recognisable and the urgency is convincing",
      "Ask the caller to email you the request before you proceed",
      "Refuse to bypass the approval process regardless of who is calling — hang up and call the CEO back on a known, verified number to confirm the request independently",
      "Transfer half the amount immediately and wait for written confirmation for the rest"
    ],
    answerIndex: 2,
    explanation: "CEO fraud (BEC — Business Email Compromise) frequently uses phone calls alongside emails. The key red flag is the instruction to bypass the normal financial approval process — legitimate urgent requests still follow proper controls. Voice can be spoofed or impersonated. Always call the person back on a number you already know (not one they provide) and follow all financial authorisation procedures regardless of perceived urgency."
  },
  {
    id: "so-h-02",
    category: "social",
    difficulty: "hard",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#9888; Supply Chain Attack Pattern</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#127981;&#128279;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Supply Chain Social Engineering</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">Attackers target a small software supplier used by many large enterprises. They compromise the supplier support team via spear phishing, gaining access to the update server. A malicious update is pushed to all enterprise customers. The enterprise security team trusts the known supplier and allows the update through. (Based on SolarWinds SUNBURST attack, 2020)</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Supply chain attacks exploit trusted relationships — the enterprise trusts the supplier so malicious content bypasses supplier-focused security controls</div><div class="ae-ann"><span class="ae-ann-num">2</span>Signing updates with the legitimate supplier key makes the malicious update indistinguishable from a legitimate one cryptographically</div><div class="ae-ann"><span class="ae-ann-num">3</span>18,000+ organisations installed the malicious SolarWinds update because it was signed by the legitimate vendor key</div></div></div>',
    question: "Why do supply chain attacks defeat most traditional perimeter security controls?",
    choices: [
      "Supply chain attacks use zero-day exploits that no firewall can detect",
      "The malicious software arrives from a trusted vendor signed with legitimate certificates via normal update channels — every security control that validates origin and integrity incorrectly marks it as safe. The attack exploits trust relationships rather than technical vulnerabilities",
      "Perimeter firewalls cannot scan compressed update files",
      "Supply chain attacks only affect open-source software",
    ],
    answerIndex: 1,
    explanation: "Supply chain attacks exploit the assumption that trusted vendors deliver safe software. SolarWinds SUNBURST succeeded because the update was signed with the legitimate certificate, delivered via the official update mechanism, and came from a vendor with existing privileged network access. Defence requires: software composition analysis, vendor security assessments, and network segmentation limiting what management software can access."
  },
  {
    id: "so-h-03",
    category: "social",
    difficulty: "hard",
    type: "mcq",
    question: "A fraudster spent 10 minutes on a LinkedIn call, building enough trust to socially engineer an employee into transferring $100 million. What made this attack so successful despite the short interaction?",
    choices: [
      "The fraudster had technical hacking skills that bypassed security systems",
      "The employee had not been trained in security awareness",
      "The attacker did prior research on the target using publicly available information from LinkedIn and social media to appear credible, then exploited trust and urgency to bypass normal verification",
      "The company had no financial controls for wire transfers"
    ],
    answerIndex: 2,
    explanation: "As shown in the threats page case study, attackers research targets thoroughly before contact — job title, colleagues' names, ongoing projects, and company structure — all publicly visible on LinkedIn and social media. This background knowledge creates convincing credibility in a short call. The defence is: always verify financial requests through a separate confirmed channel, no matter how convincing the caller seems, and limit the personal and professional information you share publicly online."
  },
  {
    id: "so-h-04",
    category: "social",
    difficulty: "hard",
    type: "mcq",
    question: "In the Twitter 2020 breach, attackers targeted employees by phone, impersonating internal IT staff and convincing them to hand over credentials. What made this insider-assisted social engineering so difficult to defend against?",
    choices: [
      "Twitter had no security awareness training programme",
      "The attackers exploited trust in apparent authority — employees believed they were helping legitimate internal IT staff, so they had no reason to be suspicious of a normal-seeming request",
      "The employees involved had no security clearance and should not have had access to the tools",
      "The attack used advanced malware that bypassed Twitter's defences"
    ],
    answerIndex: 1,
    explanation: "The Twitter breach required no hacking tools — attackers simply called employees, impersonated IT support, and asked for credentials. Employees complied because the request appeared to come from a position of authority within the company. This illustrates why no one should ask you for your credentials over the phone, even if they claim to be internal IT. Always verify such requests through a separate, confirmed internal channel before complying."
  },
  {
    id: "so-h-05",
    category: "social",
    difficulty: "hard",
    type: "mcq",
    question: "An attacker identifies a target employee on LinkedIn, learns the names of their manager and colleagues, and then calls posing as a new team member asking for help with a system they cannot access. The employee helps by sharing their login. Which element of this attack made it most effective?",
    choices: [
      "The attacker used technical skills to make the call untraceable",
      "The employee was breaking company policy by having access to the system",
      "The attacker used publicly researched personal context — real names, team structure, and a plausible scenario — to create an entirely believable reason for the request",
      "The attack happened outside of business hours when security monitoring is reduced"
    ],
    answerIndex: 2,
    explanation: "Social engineering is effective because it exploits human trust rather than technical vulnerabilities. By researching the target beforehand and constructing a plausible narrative using real names and details, the attacker bypasses the target's natural scepticism. The defence: never share credentials regardless of how convincing the request is. If someone needs access, direct them to the official IT or HR process."
  },
  {
    id: "so-h-06",
    category: "social",
    difficulty: "hard",
    type: "mcq",
    question: "The threats page describes an insider threat where a trusted employee with legitimate system access deliberately exfiltrated sensitive data. Why are insider threats particularly difficult to detect compared to external attacks?",
    choices: [
      "Insider threats always involve disgruntled employees who behave obviously differently",
      "Security systems are not designed to monitor employees at all",
      "Insiders use legitimate credentials to access systems they are authorised to use — their activity looks identical to normal work, so traditional security tools that focus on external intrusion do not flag it",
      "Insider threats are rare and companies do not invest in protecting against them"
    ],
    answerIndex: 2,
    explanation: "Insider threats are among the hardest to detect because the attacker already has legitimate access. Their login activity appears normal — they are simply doing what they are authorised to do, but for malicious purposes. Effective defences include behavioural monitoring for unusual access patterns (such as accessing files outside their role or downloading large volumes of data), strict least-privilege access (giving employees only the access they genuinely need), and clear reporting channels for suspicious colleague behaviour."
  },
  {
    id: "dv-e-01",
    category: "devices",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128247; Device Lock Security Comparison</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128247;&#128274;&#128275;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Mobile Screen Lock Comparison</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">Device A: No screen lock — instant access to all apps. Device B: 4-digit PIN — 10,000 possible combinations. Device C: Biometric + 12-character alphanumeric passphrase. For a device with work email access, which provides adequate protection?</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>No screen lock means instant access to all data and apps for anyone who finds or steals the device</div><div class="ae-ann"><span class="ae-ann-num">2</span>4-digit PIN provides minimal protection — 10,000 combinations is feasible to brute force on a rooted device</div><div class="ae-ann"><span class="ae-ann-num">3</span>Biometric with a strong passphrase backup provides both convenience and strong security</div></div></div>',
    question: "What is the minimum acceptable mobile device lock for a device that has access to work email?",
    choices: [
      "A 4-digit PIN is sufficient — 10,000 combinations is enough protection",
      "No lock is acceptable if you never leave the device unattended",
      "A 6-digit PIN minimum — ideally biometric with a strong alphanumeric passphrase backup, as devices with work data are high-value targets",
      "Pattern unlock is more secure than a PIN because it is based on a spatial grid",
    ],
    answerIndex: 2,
    explanation: "A 4-digit PIN provides only 10,000 combinations — modern cracking tools can attempt these in seconds on a rooted device. A 6-digit PIN provides 1,000,000 combinations. Biometric authentication provides convenience with strong security and is acceptable as a primary factor if backed by a strong passphrase. Pattern unlock is generally weaker (visible smudge patterns on screens often reveal the pattern)."
  },
  {
    id: "dv-e-02",
    category: "devices",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Examine this popup</div><div class="ae-box" style="background:#1a1a2e;color:#eee;text-align:center;padding:20px;"><div style="font-size:36px;margin-bottom:8px;">&#128268;</div><div style="font-size:14px;font-weight:700;color:#ffd700;margin-bottom:8px;">Bluetooth Always On and Discoverable<span class="ae-marker">1</span></div><div style="font-size:12px;color:#bbb;line-height:1.65;margin-bottom:14px;">Your laptop Bluetooth is always on and set to discoverable mode in public. An attacker with a Bluetooth scanner can identify your device, and attempt Bluejacking (unsolicited messages), Bluesnarfing (extracting data), or BlueBorne (RCE exploits) — all requiring only physical proximity within ~10 metres.<span class="ae-marker">2</span></div><div style="background:#e74c3c;color:white;padding:8px 20px;border-radius:4px;font-size:12px;font-weight:700;display:inline-block;cursor:pointer;">Click Here Now</div><div style="font-size:10px;color:rgba(255,255,255,.35);margin-top:6px;font-family:monospace;">BlueBorne (2017) affected 5.3 billion devices — no pairing required</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Discoverable mode broadcasts your device to all nearby Bluetooth scanners — this is unnecessary outside of active pairing</div><div class="ae-ann"><span class="ae-ann-num">2</span>Bluetooth left on in public significantly increases attack surface</div><div class="ae-ann"><span class="ae-ann-num">3</span>BlueBorne exploited unpatched Bluetooth to achieve remote code execution with no user interaction</div></div></div>',
    question: "What Bluetooth security practice most reduces the attack surface in public spaces?",
    choices: [
      "Keeping Bluetooth on but in non-discoverable mode provides complete protection",
      "Turn off Bluetooth when not actively using it in public spaces. If it must stay on, ensure discoverable mode is disabled and keep all devices fully patched",
      "Bluetooth is only vulnerable on Android devices",
      "Bluetooth attacks require the attacker to first know your device name",
    ],
    answerIndex: 1,
    explanation: "Bluetooth attack surface is minimised by turning it off when not needed. If it must stay on, ensure the device is not in discoverable mode. Keep all devices patched — BlueBorne and similar vulnerabilities are addressed in firmware updates. In high-risk environments (airports, conferences), disable Bluetooth entirely."
  },
  {
    id: "dv-e-03",
    category: "devices",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128064; Unattended Device Risk</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128187;&#128065;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Unattended Unlocked Laptop</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">You step away from your desk for 5 minutes, leaving your laptop unlocked and logged in with admin-level access. In 5 minutes a malicious actor could: install a hardware keylogger, copy files to a USB drive, create a new admin account, install malware, or take screenshots of sensitive data.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>5 minutes is more than enough time to install persistent malware or extract significant data from an unlocked device</div><div class="ae-ann"><span class="ae-ann-num">2</span>Physical access to an unlocked admin session is often described as game over — no encryption or network controls protect against it</div><div class="ae-ann"><span class="ae-ann-num">3</span>Windows + L (Mac: Cmd+Ctrl+Q) instantly locks the screen — this takes under one second</div></div></div>',
    question: "What is the most important habit to prevent unauthorised access when stepping away from your computer?",
    choices: [
      "Log out of any sensitive applications before leaving",
      "Lock your screen every time you step away — Windows + L or Cmd+Ctrl+Q. Even a 2-minute absence is sufficient for a malicious actor with physical access",
      "Position your monitor away from windows and doors",
      "Only leave your desk during lunch when the office is empty",
    ],
    answerIndex: 1,
    explanation: "Screen locking is the most fundamental physical security habit. An unlocked unattended device gives any physically proximate person full access — bypassing all network security, encryption, and access controls. Configure your device to lock automatically after 1-2 minutes of inactivity as a fallback. This is commonly required by organisational security policies."
  },
  {
    id: "dv-e-04",
    category: "devices",
    difficulty: "easy",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; App Permission Review</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128241;&#128272;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Excessive App Permissions</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">A flashlight app requests access to: Contacts, Camera, Microphone, Location (always on), SMS messages, Call history, and all Storage. A flashlight app requires only access to the camera flash LED — nothing else. Every additional permission is potentially a data collection vector.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>A flashlight needs camera flash access only — every additional permission is a red flag</div><div class="ae-ann"><span class="ae-ann-num">2</span>Requesting always-on location access for a non-navigation app has no legitimate use case</div><div class="ae-ann"><span class="ae-ann-num">3</span>Legitimate apps follow least privilege — they request only what is functionally necessary</div></div></div>',
    question: "What principle should guide your decision when a flashlight app requests access to your contacts and microphone?",
    choices: [
      "Accept all permissions — apps need broad access for future features",
      "Apply the principle of least privilege: only grant permissions functionally necessary for the app stated purpose. A flashlight needs camera flash only — contacts and microphone access should be denied or the app deleted",
      "Check the app store rating before deciding on permissions",
      "Only deny location access — other permissions are less sensitive",
    ],
    answerIndex: 1,
    explanation: "The principle of least privilege requires that software is granted only the permissions necessary for its stated function. Excessive permission requests indicate either data harvesting or malware. On iOS: deny individual permissions in Settings > Privacy. On Android: revoke permissions in App Settings after installation. Delete apps that request inexplicably broad access."
  },
  {
    id: "dv-e-05",
    category: "devices",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Examine this popup</div><div class="ae-box" style="background:#1a1a2e;color:#eee;text-align:center;padding:20px;"><div style="font-size:36px;margin-bottom:8px;">&#9888;&#65039;</div><div style="font-size:14px;font-weight:700;color:#ffd700;margin-bottom:8px;">Security Certificate Warning<span class="ae-marker">1</span></div><div style="font-size:12px;color:#bbb;line-height:1.65;margin-bottom:14px;">Your browser shows: "Your connection is not private. Attackers might be trying to steal your information from example-site.com. NET::ERR_CERT_DATE_INVALID." The certificate expired 3 days ago. You are trying to access your company VPN portal.<span class="ae-marker">2</span></div><div style="background:#e74c3c;color:white;padding:8px 20px;border-radius:4px;font-size:12px;font-weight:700;display:inline-block;cursor:pointer;">Click Here Now</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>An expired certificate means the site cannot cryptographically prove its identity to your browser</div><div class="ae-ann"><span class="ae-ann-num">2</span>Clicking Proceed Anyway bypasses the security check that prevents man-in-the-middle attacks</div><div class="ae-ann"><span class="ae-ann-num">3</span>For internal systems like VPN portals, report the expired certificate to IT immediately rather than bypassing the warning</div></div></div>',
    question: "Your company VPN portal shows a certificate expiry error. What is the correct action?",
    choices: [
      "Click Proceed Anyway — it is your own company system so it is safe to bypass",
      "Report the expired certificate to IT immediately and do not bypass the warning — even for internal systems, bypassing certificate errors disables authentication that prevents MITM attacks",
      "Accept the risk for one day until IT fixes it",
      "Use a different browser that might not show the warning",
    ],
    answerIndex: 1,
    explanation: "Certificate warnings should never be bypassed, even for known internal systems. An expired certificate means the browser cannot verify the server identity — a MITM attacker could present a similarly expired fake certificate. Report to IT security immediately. Clicking Proceed Anyway trains employees to ignore security warnings, which is a dangerous habit for all sites."
  },
  {
    id: "dv-e-06",
    category: "devices",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128260; Patch Management Comparison</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128187;&#128260;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Automatic Software Updates</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">User A disables automatic updates because they sometimes interrupt work and updates monthly. User B enables automatic updates scheduled during off-hours. WannaCry ransomware (May 2017) exploited a Windows vulnerability patched 8 weeks earlier — only unpatched systems were infected.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>WannaCry (2017) exploited MS17-010, patched in March 2017 — organisations that patched promptly were completely protected</div><div class="ae-ann"><span class="ae-ann-num">2</span>The window between patch release and installation is the period of maximum known vulnerability</div><div class="ae-ann"><span class="ae-ann-num">3</span>Scheduling updates for off-hours minimises disruption while maintaining security</div></div></div>',
    question: "Why is the time between a security patch release and its installation called the vulnerability window, and why should it be minimised?",
    choices: [
      "Attackers take at least 30 days to analyse patches before creating exploits so slow patching is acceptable",
      "Once a patch is released, attackers reverse-engineer it to identify the vulnerability and create exploits — often within days. Your system is exposed to known attacks during this window. Automatic updates minimise it",
      "Patches sometimes introduce new vulnerabilities so slower rollout allows testing",
      "Only servers need timely patching — endpoint patching can wait",
    ],
    answerIndex: 1,
    explanation: "When a security patch is released, it publicly reveals the vulnerability. Attackers reverse-engineer patches to create exploits — this can happen within 24-72 hours. WannaCry exploited MS17-010, patched 8 weeks earlier — organisations that applied the patch promptly were fully protected. Automatic updates scheduled for off-hours are the most effective way to minimise the vulnerability window."
  },
  {
    id: "dv-m-01",
    category: "devices",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; BYOD Security Risk Assessment</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128188;&#128241;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">BYOD — Personal Device on Corporate Network</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">An employee uses their personal smartphone for work email and corporate network access. The phone runs an outdated OS (2 years behind), has 47 apps installed including games from unknown developers, is shared with family members, and has no MDM profile installed. It has access to Salesforce, HR systems, and the corporate file server.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Outdated OS contains unpatched vulnerabilities — a security liability with privileged network access</div><div class="ae-ann"><span class="ae-ann-num">2</span>Unvetted personal apps may be granted access to work data stored on the device</div><div class="ae-ann"><span class="ae-ann-num">3</span>Without MDM, the organisation cannot remotely wipe work data if the device is lost or enforce encryption</div></div></div>',
    question: "What BYOD policy control most effectively reduces the risk of corporate data exposure?",
    choices: [
      "Requiring employees to install antivirus on personal devices",
      "MDM enrollment with enforced policies: minimum OS version, encryption, remote wipe capability, and containerisation separating work and personal data",
      "Restricting BYOD to email only and banning cloud storage",
      "Requiring employees to use only apps from a company app store",
    ],
    answerIndex: 1,
    explanation: "MDM provides enforcement of security standards on devices accessing corporate resources: minimum OS/patch levels, encryption, screen lock requirements, remote wipe of work data, and containerisation. Without MDM, the organisation has no visibility or control over devices with privileged access. Containerisation is particularly important — it allows work data to be wiped remotely without affecting personal content."
  },
  {
    id: "dv-m-02",
    category: "devices",
    difficulty: "medium",
    type: "mcq",
    question: "You need to charge your phone urgently at an airport. There is a free public USB charging port on the wall and someone offers to lend you their cable. What is the safest option?",
    choices: [
      "Use the public USB port — it only transfers power, not data",
      "Accept the borrowed cable — cables cannot carry malware",
      "Use your own cable plugged into a mains power socket, or use a charge-only USB adaptor if only USB ports are available",
      "Use the public USB port but do not open any apps while charging"
    ],
    answerIndex: 2,
    explanation: "Juice jacking attacks use malicious public USB charging points or tampered cables to silently install malware or steal data while your device charges. As shown in the threats case study on devices and public charging ports, always use your own cable and a mains plug socket. If only a USB port is available, use a charge-only USB data blocker adaptor."
  },
  {
    id: "dv-m-03",
    category: "devices",
    difficulty: "medium",
    type: "mcq",
    scenarioHtml: '<div class="ae-wrap"><div class="ae-label">&#128203; Full Disk Encryption Value</div><div class="ae-box" style="text-align:center;padding:20px 16px;"><div style="font-size:52px;margin-bottom:10px;">&#128187;&#9878;</div><div style="font-size:13px;font-weight:700;color:#1a1a2e;margin-bottom:8px;">Full Disk Encryption — Lost Laptop</div><div style="font-size:12px;color:#555;line-height:1.65;max-width:360px;margin:0 auto;text-align:left;">Scenario A: Laptop without disk encryption is lost. Attacker removes hard drive, connects as external storage on their machine, and copies all data (documents, cached credentials, browser saved passwords) without needing the Windows login password. Time: 10 minutes. Scenario B: Laptop with BitLocker encryption is lost. Attacker removes drive. All data reads as random encrypted bytes — completely useless.</div></div><div class="ae-annotations"><div class="ae-ann"><span class="ae-ann-num">1</span>Windows login password does NOT protect data if the drive is removed — it only prevents booting, not reading the raw drive</div><div class="ae-ann"><span class="ae-ann-num">2</span>BitLocker (Windows) and FileVault (Mac) encrypt all data at rest — the drive is unreadable without the encryption key</div><div class="ae-ann"><span class="ae-ann-num">3</span>Enabling encryption is free, built-in to modern OS, and one of the highest return-on-investment security controls</div></div></div>',
    question: "A laptop with a Windows login password but no disk encryption is stolen. Why can an attacker easily access all its data?",
    choices: [
      "They can guess the Windows password using brute force software",
      "The Windows login password only controls OS access — removing the drive and reading it as external storage bypasses all OS-level authentication. Disk encryption protects data at rest regardless of how the drive is accessed",
      "They have tools that crack Windows passwords in seconds",
      "Modern Windows passwords are stored unencrypted in the registry",
    ],
    answerIndex: 1,
    explanation: "Windows login credentials control access to the running operating system only. Any attacker with physical drive access can connect it as external storage and read all files without authentication because the filesystem is unencrypted. BitLocker and FileVault solve this by encrypting all data at rest — the drive reads as random bytes without the decryption key. Always enable full disk encryption on portable devices."
  },
  {
    id: "dv-m-04",
    category: "devices",
    difficulty: "medium",
    type: "mcq",
    question: "A pop-up message appears on your computer warning that a virus has been detected and telling you to call a phone number immediately for support. What should you do?",
    choices: [
      "Call the number — the warning could be genuine and you should not ignore it",
      "Close the pop-up or browser tab immediately and run a scan using your genuine antivirus software — do not call the number",
      "Click the button in the pop-up to remove the virus automatically",
      "Restart the computer and then call the number if the warning appears again"
    ],
    answerIndex: 1,
    explanation: "This is a scareware or tech support scam. Legitimate operating systems and antivirus software do not direct you to call a phone number via a pop-up. Calling the number connects you to a fraudster who will pressure you into paying for fake services or installing remote access software. Close the pop-up and run a scan with your installed, trusted antivirus tool."
  },
  {
    id: "dv-m-05",
    category: "devices",
    difficulty: "medium",
    type: "mcq",
    question: "Your home Wi-Fi router still has the default username and password printed on a label on its side. Why is this a significant security risk?",
    choices: [
      "The label can be seen by visitors who might write it down",
      "Default router credentials are publicly listed in manufacturer documentation and known to attackers — anyone who can reach your router's admin page can log in and take control of your network",
      "Default passwords expire after 90 days, leaving the router unsecured",
      "The default password is too short to secure a home network"
    ],
    answerIndex: 1,
    explanation: "Default router usernames and passwords (such as admin/admin or admin/password) are documented publicly online for every model. Attackers scan for routers using these defaults. Once in, they can redirect your traffic, intercept your data, or use your network to attack others. Always change the default admin username and password on any router or network device as soon as you set it up."
  },
  {
    id: "dv-h-01",
    category: "devices",
    difficulty: "hard",
    type: "mcq",
    question: "A supply chain attack delivers malware inside a legitimate software update from a trusted vendor. Why is this attack so effective compared to a standard phishing email?",
    choices: [
      "Supply chain malware is more powerful and cannot be removed by antivirus",
      "The victim installs the malicious update themselves from a source they trust and have used before — there is no suspicious link to click, so awareness training does not help",
      "Supply chain attacks only target government systems where phishing would be blocked",
      "Vendors always send updates by email, making them easier to intercept"
    ],
    answerIndex: 1,
    explanation: "Supply chain attacks work because the malware is delivered inside software the victim actively chose to install from a trusted vendor. Unlike phishing, there is no suspicious email or link to question. The SolarWinds attack used this method to compromise thousands of organisations including government agencies — all of whom installed the update thinking it was routine."
  },
  {
    id: "dv-h-02",
    category: "devices",
    difficulty: "hard",
    type: "mcq",
    question: "An organisation's files have been encrypted by ransomware. The attackers demand payment in cryptocurrency in exchange for the decryption key. Why is paying the ransom generally not recommended?",
    choices: [
      "Cryptocurrency payments are illegal in most countries",
      "Paying always results in higher ransom demands rather than file recovery",
      "Payment does not guarantee working decryption keys, funds further criminal activity, and signals that the organisation will pay — making it a future target",
      "Most ransomware self-destructs after 48 hours without payment, recovering files automatically"
    ],
    answerIndex: 2,
    explanation: "Law enforcement and cybersecurity experts advise against paying ransoms. Attackers frequently deliver broken decryption keys, demand further payments, or take the money without providing any key at all. Payment also marks the organisation as willing to pay, inviting repeat attacks. The only reliable recovery method is restoring from secure, offline backups that were made before the infection."
  },
  {
    id: "dv-h-03",
    category: "devices",
    difficulty: "hard",
    type: "mcq",
    question: "Ransomware has been detected on one workstation and is rapidly encrypting files across shared network drives. What is the single most important immediate action?",
    choices: [
      "Run the installed antivirus software and quarantine the infected files",
      "Immediately disconnect the infected device from the network — physically unplug the network cable or disable Wi-Fi — to stop the ransomware spreading to other systems",
      "Restart the infected device to stop the encryption process",
      "Copy critical files to a USB drive before the ransomware reaches them"
    ],
    answerIndex: 1,
    explanation: "When ransomware is detected, isolation is the top priority. Every second it remains connected, it continues encrypting network shares and spreading. Disconnect physically from the network first, then report to IT security. Do not restart — this can make recovery harder. Do not plug in a USB drive — it may also become encrypted and could spread the ransomware further."
  },
  {
    id: "dv-h-04",
    category: "devices",
    difficulty: "hard",
    type: "mcq",
    question: "A Man-in-the-Middle attack on public Wi-Fi allows an attacker to read all unencrypted traffic between you and websites. Which activity carries the most serious risk on an unsecured public Wi-Fi network?",
    choices: [
      "Reading a public news article on a well-known website",
      "Logging into your work email or online banking without using a VPN",
      "Streaming a film through an official paid service",
      "Checking a sports score on a results website"
    ],
    answerIndex: 1,
    explanation: "Man-in-the-Middle attacks on public Wi-Fi intercept the data passing between your device and the internet. Logging into sensitive accounts such as work email or banking without a VPN exposes your credentials and personal data to the attacker. A VPN encrypts all traffic before it leaves your device, making interception useless. Always use a VPN on any network you do not control."
  },
  {
    id: "dv-h-05",
    category: "devices",
    difficulty: "hard",
    type: "mcq",
    question: "An attacker gains physical access to an office by tailgating through a secure door, then connects a small device to a USB port on an unattended, unlocked workstation. What two security failures made this attack possible?",
    choices: [
      "Weak passwords and no antivirus software on the workstation",
      "Tailgating through the door unchallenged, and leaving a workstation unlocked and unattended — allowing physical access to the device",
      "The building had no CCTV cameras and poor lighting",
      "The organisation had no visitor sign-in book at reception"
    ],
    answerIndex: 1,
    explanation: "Physical security is the foundation of digital security. Tailgating (following someone through a secured entry without badging in) should always be challenged — politeness is not an excuse for a security breach. An unlocked, unattended workstation gives an attacker direct access to everything on it. Always lock your screen before stepping away (Windows: Win+L, Mac: Cmd+Ctrl+Q) and challenge anyone you do not recognise in a secure area."
  },
  {
    id: "dv-h-06",
    category: "devices",
    difficulty: "hard",
    type: "mcq",
    question: "Your computer is showing ransomware — your files are being encrypted and a ransom demand has appeared. What is the correct sequence of immediate actions?",
    choices: [
      "Pay the ransom first to recover files, then disconnect the device and report it to IT",
      "Disconnect from the network immediately, do not attempt to remove the malware yourself, and report to IT security straight away",
      "Try to delete the ransomware files, restart the device, and only report it if the problem continues",
      "Copy your most important files to a USB drive before disconnecting, then report it"
    ],
    answerIndex: 1,
    explanation: "The correct response to ransomware: (1) Disconnect from the network immediately — physically unplug the cable or turn off Wi-Fi. (2) Do not attempt to clean it yourself — this can destroy evidence needed for recovery. (3) Report to IT security immediately. Avoid plugging in USB drives as they can become encrypted and spread the attack. Paying the ransom is discouraged and does not guarantee file recovery."
  },

];

// -----------------------------
// Quiz state
// -----------------------------
let filtered = [];
let currentIndex = 0;
let score = 0;
let selectedIndex = null;
let locked = false; // prevent double answering

// How many questions to run per session
const SESSION_SIZE = 10;

// -----------------------------
// Helpers
// -----------------------------
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setMiniUI() {
  const total = filtered.length;
  const qNum = Math.min(currentIndex + 1, total);
  if (qCounterEl) qCounterEl.textContent = `${qNum} / ${total}`;
  if (scoreMiniEl) scoreMiniEl.textContent = String(score);

  if (progressBarEl) {
    const pct = total ? (currentIndex / total) * 100 : 0;
    progressBarEl.style.width = `${pct}%`;
  }
}

function getFilters() {
  const cat = categorySelect ? categorySelect.value : "all";
  const diff = difficultySelect ? difficultySelect.value : "all";
  return { cat, diff };
}

function buildSession() {
  const { cat, diff } = getFilters();

  // Filter by category & difficulty
  let pool = QUESTION_BANK.filter(q => {
    const catOk = (cat === "all") || (q.category === cat);
    const diffOk = (diff === "all") || (q.difficulty === diff);
    return catOk && diffOk;
  });

  // Safety: if not enough questions, fall back gracefully
  // (But your goal is 10 per category per difficulty mix)
  pool = shuffle(pool);

  // Limit to session size
  filtered = pool.slice(0, Math.min(SESSION_SIZE, pool.length));

  currentIndex = 0;
  score = 0;
  selectedIndex = null;
  locked = false;

  // Reset UI
  scoreEl.textContent = "";
  if (feedbackEl) feedbackEl.textContent = "";
  nextBtn.style.display = "inline-block";
  nextBtn.disabled = true; // enabled after answer
  const completeNav = document.getElementById("quiz-complete-nav");
  if (completeNav) completeNav.hidden = true;

  loadQuestion();
}

function loadQuestion() {
  if (!filtered.length) {
    questionEl.textContent = "No questions match your selection yet.";
    answersEl.innerHTML = "";
    nextBtn.style.display = "none";
    if (feedbackEl) feedbackEl.textContent = "Try a different category/difficulty.";
    setMiniUI();
    return;
  }

  const q = filtered[currentIndex];
  locked = false;
  selectedIndex = null;

  // Visual scenario panel
  if (scenarioVisualEl) {
    if (q.scenarioHtml) {
      scenarioVisualEl.innerHTML = q.scenarioHtml;
      scenarioVisualEl.hidden = false;
    } else {
      scenarioVisualEl.innerHTML = "";
      scenarioVisualEl.hidden = true;
    }
  }

  // Populate q-meta bar
  if (qMetaEl) {
    const catIcons = {phishing:'\u{1F4E7}', passwords:'\u{1F512}', social:'\u{1F465}', devices:'\u{1F4BB}'};
    const catNames = {phishing:'Phishing', passwords:'Passwords', social:'Social Engineering', devices:'Devices'};
    const diffColors = {easy:'#27ae60', medium:'#e67e22', hard:'#c0392b'};
    if (qCatBadge) qCatBadge.textContent = (catIcons[q.category] || '') + ' ' + (catNames[q.category] || q.category);
    if (qDiffBadge) {
      qDiffBadge.textContent = q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1);
      qDiffBadge.style.background = diffColors[q.difficulty] || '#666';
    }
    if (qVisBadge) qVisBadge.hidden = !q.scenarioHtml;
    if (qNumEl) qNumEl.textContent = Math.min(currentIndex + 1, filtered.length) + ' / ' + filtered.length;
    qMetaEl.hidden = false;
  }
  questionEl.textContent = q.question;
  answersEl.innerHTML = "";
  if (feedbackEl) {
  feedbackEl.textContent = "";
  feedbackEl.style.display = "none";   // 🔥 hide for next question
}
  nextBtn.disabled = true;

  // accessibility: label the answers group
  answersEl.setAttribute("role", "group");
  answersEl.setAttribute("aria-label", "Answer choices");

  const labels = ["A", "B", "C", "D", "E"];
  q.choices.forEach((choice, idx) => {
    const btn = document.createElement("button");
    // Add keyboard badge + text
    const badge = document.createElement("span");
    badge.className = "key-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.textContent = String(idx + 1);
    const txt = document.createElement("span");
    txt.textContent = choice;
    btn.appendChild(badge);
    btn.appendChild(txt);
    btn.style.display = "flex";
    btn.style.alignItems = "center";
    btn.style.textAlign = "left";
    btn.setAttribute("aria-label", "Option " + labels[idx] + " (press " + (idx+1) + "): " + choice);
    btn.dataset.idx = idx;

    btn.addEventListener("click", () => handleAnswer(idx));
    answersEl.appendChild(btn);
  });

  setMiniUI();
  startTimer();

  // accessibility: move focus to the question text (after render)
  if (questionEl) {
    questionEl.setAttribute("tabindex", "-1");
    questionEl.setAttribute("aria-atomic", "true");
    setTimeout(() => questionEl.focus(), 60);
  }
}

function handleAnswer(idx) {
  if (locked) return;
  clearTimer();
  locked = true;
  selectedIndex = idx;

  const q = filtered[currentIndex];
  const correct = q.answerIndex;

  const labels = ["A", "B", "C", "D", "E"];
  const buttons = [...answersEl.querySelectorAll("button")];
  buttons.forEach((b, i) => {
    b.disabled = true;
    b.setAttribute("aria-disabled", "true");
    if (i === correct) {
      b.style.borderColor = "rgba(0, 255, 120, 0.75)";
      b.style.boxShadow = "0 0 18px rgba(0, 255, 120, 0.20)";
      b.setAttribute("aria-label", "Option " + labels[i] + " (correct answer): " + b.textContent);
    }
    if (i === idx && i !== correct) {
      b.style.borderColor = "rgba(255, 70, 70, 0.75)";
      b.style.boxShadow = "0 0 18px rgba(255, 70, 70, 0.20)";
      b.setAttribute("aria-label", "Option " + labels[i] + " (your incorrect answer): " + b.textContent);
    }
  });

  if (idx === correct) score++;

  if (feedbackEl) {
  feedbackEl.style.display = "block";   // 🔥 show it now
  feedbackEl.textContent = q.explanation || 
    "Good effort — review why this choice is correct.";
}

  if (scoreMiniEl) scoreMiniEl.textContent = String(score);
  nextBtn.disabled = false;

  // If last question, change button label
  if (currentIndex === filtered.length - 1) {
    nextBtn.textContent = "Finish";
  } else {
    nextBtn.textContent = "Next";
  }
}

function next() {
  if (!filtered.length) return;
  clearTimer();

  // Must answer before moving on
  if (!locked) return;

  currentIndex++;

  if (currentIndex < filtered.length) {
    loadQuestion();
  } else {
    showScore();
  }
}

function showScore() {
  clearTimer();
  questionEl.textContent = "Training Complete!";
  answersEl.innerHTML = "";
  nextBtn.style.display = "none";

  if (progressBarEl) progressBarEl.style.width = "100%";

  const total = filtered.length;
  const pct = total ? Math.round((score / total) * 100) : 0;

  scoreEl.textContent = `Your score: ${score}/${total} (${pct}%)`;

  if (feedbackEl) {
    if (pct >= 80) feedbackEl.textContent = "Excellent. Keep practicing to maintain strong habits.";
    else if (pct >= 60) feedbackEl.textContent = "Good progress. Review the explanations and try again.";
    else feedbackEl.textContent = "Keep training. Focus on the explanations and retake the quiz.";
    feedbackEl.style.display = "block";
  }

  // Save result to dashboard if student ID provided
  const sidField = document.getElementById("studentIdField");
  const sid = sidField ? sidField.value.trim().toUpperCase() : "";
  const SID_RE = /^S\d{7}$/i;

  if (sid && SID_RE.test(sid)) {
    const { cat, diff } = getFilters();
    fetch("/api/quiz/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student_id: sid, score, total, category: cat, difficulty: diff })
    })
    .then(r => r.json())
    .then(data => {
      const msg = document.createElement("p");
      msg.style.cssText = "margin-top:10px;font-size:0.85rem;color:rgba(0,240,255,0.85);";
      msg.textContent = data.error
        ? "Could not save result: " + data.error
        : "\u2713 Result saved to dashboard for " + sid + ".";
      scoreEl.after(msg);
    })
    .catch(() => {});
  } else if (sid) {
    const warn = document.createElement("p");
    warn.style.cssText = "margin-top:10px;font-size:0.82rem;color:#ff6b6b;";
    warn.textContent = "Student ID format invalid \u2014 result not saved. Use S followed by 7 digits.";
    scoreEl.after(warn);
  }

  // Post-quiz navigation panel
  const nav = document.getElementById("quiz-complete-nav");
  if (nav) {
    nav.hidden = false;
    if (typeof lucide !== "undefined") lucide.createIcons();
    const retakeBtn = document.getElementById("retakeBtn");
    if (retakeBtn) retakeBtn.onclick = () => buildSession();
  }
}


// -----------------------------
// Events
// -----------------------------
nextBtn.addEventListener("click", next);

// Rebuild quiz when dropdown changes
if (categorySelect) categorySelect.addEventListener("change", buildSession);
if (difficultySelect) difficultySelect.addEventListener("change", buildSession);

// Start immediately (or you can keep a Start button if you prefer)
buildSession();

// -----------------------------------------------
// Accessibility: keyboard shortcuts for answers (1-4) and Enter for Next
// -----------------------------------------------
document.addEventListener("keydown", function(e) {
  if (locked || !filtered.length) return;
  const map = { "1": 0, "2": 1, "3": 2, "4": 3 };
  if (map[e.key] !== undefined) {
    const idx = map[e.key];
    const btns = answersEl ? answersEl.querySelectorAll("button") : [];
    if (btns[idx] && !btns[idx].disabled) {
      btns[idx].click();
    }
  }
});

document.addEventListener("keydown", function(e) {
  if (e.key === "Enter" && nextBtn && !nextBtn.disabled && document.activeElement !== nextBtn) {
    // Only if no answer button is focused (avoid double trigger)
    const focused = document.activeElement;
    if (!focused || !focused.closest("#answers")) {
      nextBtn.click();
    }
  }
});
