# 🔐 Cryptography & Cybersecurity Portfolio

> A professional, fully responsive portfolio website for a university assignment,  
> featuring interactive cipher simulators — deployed on GitHub Pages.

**Live Demo:** `https://yourusername.github.io/portfolio-name`

---

## 📁 Project Structure

```
/
├── index.html                  ← Main portfolio page
├── cryptanalysis-project.html  ← Dedicated cipher simulator page
├── css/
│   ├── style.css               ← Main stylesheet (dark/light mode, animations)
│   └── cipher.css              ← Cipher page specific styles
├── js/
│   ├── script.js               ← Portfolio JS (navbar, animations, form, etc.)
│   └── cipher.js               ← All cipher algorithm implementations
├── assets/
│   ├── images/                 ← Place your profile photos here
│   │   └── profile.jpg         ← (add your profile photo here)
│   └── resume.pdf              ← (add your resume PDF here)
└── README.md                   ← This file
```

---

## ✨ Features

### Portfolio (index.html)
- **Hero Section** — Animated typing effect, particle canvas, floating badges
- **About Me** — Academic timeline, interests, contact info
- **Skills** — 6 skill cards with animated progress bars
- **Projects** — 4 project cards + major project highlight
- **Resume** — Full inline resume + downloadable PDF button
- **Contact** — Frontend-only contact form
- **Footer** — Social links and navigation
- **Dark / Light Mode** — Persisted via localStorage
- **Fully Responsive** — Mobile, tablet, and desktop

### Cipher Simulator (cryptanalysis-project.html)
All algorithms run **entirely in the browser** — no backend needed.

| Cipher | Features |
|--------|----------|
| **Caesar** | Encrypt/Decrypt, user-defined shift key, step-by-step demo |
| **Monoalphabetic** | Encrypt/Decrypt, 26-letter key, random key generator, input validation |
| **Vigenère** | Encrypt/Decrypt, keyword-based, step-by-step trace |
| **Playfair** | 5×5 matrix display, encrypt/decrypt digraph pairs |
| **Hill (2×2)** | Matrix multiplication, modular inverse, matrix validation |
| **Frequency Analysis** | Letter count table, Chart.js bar+line chart, English avg comparison |
| **Comparison Table** | Type, security, key space, advantages, weaknesses |

---

## 🚀 Deploying to GitHub Pages

### Step 1: Create a GitHub Repository

1. Go to [github.com](https://github.com) and sign in.
2. Click **New Repository** (+ icon in top right).
3. Name it: `portfolio` (or any name you prefer).
4. Set visibility to **Public** (required for free GitHub Pages).
5. Click **Create repository**.

### Step 2: Upload Your Files

**Option A — GitHub Web Interface (easiest):**
1. Open your new repository on GitHub.
2. Click **"uploading an existing file"** or drag-and-drop files.
3. Upload **all files and folders** maintaining the directory structure:
   - `index.html`
   - `cryptanalysis-project.html`
   - `css/style.css`
   - `css/cipher.css`
   - `js/script.js`
   - `js/cipher.js`
   - `assets/resume.pdf` *(your actual resume PDF)*
   - `assets/images/profile.jpg` *(your profile photo, optional)*
4. Click **Commit changes**.

**Option B — Git Command Line:**
```bash
# Navigate to your project folder
cd "c:/Users/PC/Documents/zia sir cryptography assignment"

# Initialize git repository
git init
git add .
git commit -m "Initial commit: Portfolio website"

# Connect to GitHub (replace with your actual URL)
git remote add origin https://github.com/yourusername/portfolio.git
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. In your repository, click **Settings** tab.
2. In the left sidebar, click **Pages** (under Code and Automation).
3. Under **Source**, select **Deploy from a branch**.
4. Under **Branch**, select **main** and folder **/ (root)**.
5. Click **Save**.

### Step 4: Access Your Live Site

Wait 1–3 minutes, then visit:
```
https://yourusername.github.io/portfolio/
```

> **Note:** Replace `yourusername` with your GitHub username and `portfolio` with your repository name.

---

## 🖼️ Adding Your Profile Photo

1. Place your photo in `assets/images/` folder (e.g., `profile.jpg`).
2. In `index.html`, find the `profile-placeholder` div in the hero section.
3. Replace it with:
```html
<img src="assets/images/profile.jpg"
     alt="Your Name - Profile Photo"
     class="profile-img" />
```

---

## 📄 Adding Your Resume PDF

1. Export your CV as a PDF file.
2. Rename it to `resume.pdf`.
3. Place it in the `assets/` folder.
4. The "Download Resume" button will automatically work.

---

## ✏️ Personalizing the Website

Search for and replace these placeholders throughout `index.html`:

| Placeholder | Replace With |
|-------------|--------------|
| `Your Full Name` | Your actual full name |
| `Your University Name` | Your university's name |
| `Your Department` | e.g., Computer Science & Engineering |
| `yourname@email.com` | Your email address |
| `linkedin.com/in/yourname` | Your LinkedIn profile URL |
| `github.com/yourusername` | Your GitHub profile URL |
| `+880 1XXX-XXXXXX` | Your phone number |
| `Your City` | Your city/location |

---

## 🛠️ Technologies Used

| Technology | Purpose |
|------------|---------|
| **HTML5** | Semantic structure, accessibility |
| **CSS3** | Custom properties, animations, responsive grid |
| **Vanilla JavaScript** | All cipher algorithms, DOM manipulation |
| **[Chart.js](https://www.chartjs.org/) v4** | Frequency analysis chart (via CDN) |
| **Google Fonts** | Inter, JetBrains Mono, Orbitron |
| **CSS Grid & Flexbox** | Responsive layouts |
| **Intersection Observer API** | Scroll reveal animations |
| **Canvas API** | Particle background animation |

No build tools, no Node.js, no frameworks — pure HTML/CSS/JS.

---

## 🔬 Cipher Algorithms Reference

### Caesar Cipher
- **Formula:** `C = (P + key) mod 26` / `P = (C - key + 26) mod 26`
- **Security:** Trivially broken (25 possible keys)

### Monoalphabetic Substitution
- **Formula:** Fixed permutation mapping A-Z → key alphabet
- **Security:** Broken by frequency analysis despite 26! key space

### Vigenère Cipher
- **Formula:** `Ci = (Pi + Ki) mod 26` / `Pi = (Ci - Ki + 26) mod 26`
- **Security:** Broken by Kasiski examination and Index of Coincidence

### Playfair Cipher
- **Formula:** Digraph pairs processed via 5×5 matrix rules (row/column/rectangle)
- **Security:** Resists single-letter frequency analysis; vulnerable to digraph analysis

### Hill Cipher (2×2)
- **Formula:** `C = K × P (mod 26)` / `P = K⁻¹ × C (mod 26)`
- **Requirement:** `gcd(det(K), 26) = 1` (matrix must be invertible mod 26)
- **Security:** Vulnerable to known-plaintext attack

---

## 📝 Assignment Credits

- **Student:** Your Full Name
- **Course:** Cryptography / Information Security
- **Supervisor:** Zia Sir / [Supervisor Name]
- **University:** [University Name]
- **Department:** [Department Name]
- **Year:** 2024

---

## 📜 License

This project was created for educational purposes as a university assignment.
Feel free to use it as a reference or template for your own learning.

---

*Built with ❤️ using pure HTML, CSS, and JavaScript — no frameworks needed.*
