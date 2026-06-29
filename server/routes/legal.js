const express = require('express');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Legal knowledge base
const legalKnowledge = {
  'sexual harassment': {
    title: 'Sexual Harassment Laws in India',
    content: `## Sexual Harassment Laws in India 🇮🇳

The **Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013** (POSH Act) is the primary legislation.

### Key Sections:
- **Section 354A IPC** — Sexual harassment: up to 3 years imprisonment
- **Section 354B IPC** — Assault/force to disrobe: 3-7 years imprisonment  
- **Section 354C IPC** — Voyeurism: 1-3 years on first conviction
- **Section 354D IPC** — Stalking: up to 3 years imprisonment

### Your Rights:
- Every workplace with 10+ employees must have an **Internal Complaints Committee (ICC)**
- Right to file complaint within **3 months** of the incident
- Employer must complete inquiry within **90 days**
- Your identity must be kept **confidential**

### How to Report:
1. Report to your organization's ICC
2. File an FIR at the nearest police station
3. Contact **Women's Helpline: 1091**`
  },
  
  'fir': {
    title: 'How to File an FIR',
    content: `## How to File an FIR — Step by Step 📋

### Step-by-Step Process:
1. **Visit** the nearest police station (ideally where incident occurred)
2. **Speak** to the officer on duty and narrate the incident
3. **The police MUST register** your FIR — it's a **Zero FIR** system
4. **Get your FIR copy** — it's your right (free of charge)
5. **Note down** the FIR number for reference

### Important Rights:
- ✅ You **cannot be refused** FIR registration
- ✅ A **woman officer** must record your statement in sexual offense cases
- ✅ You can file by **email or post** if unable to visit
- ✅ You can seek help from **NCW (National Commission for Women)**

### If Police Refuse:
- Send written complaint to **Superintendent of Police (SP)**
- Contact **NCW Helpline: 7827-170-170**
- File complaint on **NCW website**`
  },

  'domestic violence': {
    title: 'Domestic Violence Act',
    content: `## Protection of Women from Domestic Violence Act, 2005

### What Constitutes Domestic Violence:
- **Physical abuse** — hitting, beating, assault
- **Emotional abuse** — insults, humiliation, threats
- **Sexual abuse** — forced intercourse, degrading treatment
- **Economic abuse** — denying financial resources, property destruction

### Your Rights:
- Right to **reside in shared household**
- Right to **protection orders** from court
- Right to **monetary relief** and maintenance
- Right to **custody of children**

### How to Get Help:
1. Call **Women Helpline: 181**
2. Approach **Protection Officer** in your district
3. File complaint at **nearest police station**
4. Contact a **Service Provider** registered under the Act`
  },

  'cyber crime': {
    title: 'Cyber Crime Against Women',
    content: `## Cyber Crime Laws for Women's Protection

### Applicable Laws:
- **Section 66E IT Act** — Capturing/publishing private images: up to 3 years
- **Section 67 IT Act** — Publishing obscene material: up to 5 years
- **Section 354D IPC** — Cyber stalking: up to 3 years
- **Section 509 IPC** — Online harassment: up to 3 years

### How to Report:
1. **National Cyber Crime Portal**: cybercrime.gov.in
2. **Helpline**: 1930
3. **Save all evidence** — screenshots, URLs, messages
4. File FIR at local or cyber crime police station`
  }
};

// POST /api/legal/chat — AI Legal Chat
router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const lowerMsg = message.toLowerCase();

    let response = {
      title: 'Legal Guidance',
      content: `Thank you for your question about "${message}".

Here's my guidance:

1. **Document everything** — Keep records including dates, times, witnesses
2. **Know your helplines** — Women Helpline (1091), Police (100), NCW (7827-170-170)
3. **Seek legal counsel** — Consult a lawyer specializing in women's rights
4. **File reports early** — Timely reporting strengthens your case

Would you like more specific information on any topic?`
    };

    // Match against knowledge base
    for (const [key, value] of Object.entries(legalKnowledge)) {
      if (lowerMsg.includes(key)) {
        response = value;
        break;
      }
    }

    // Check for common keywords
    if (lowerMsg.includes('complaint') || lowerMsg.includes('draft')) {
      response = {
        title: 'Complaint Draft Template',
        content: `## Complaint Letter Template

**To**: The Station House Officer / Internal Complaints Committee

**Subject**: Complaint regarding [Nature of Offense]

**Respected Sir/Madam,**

I, [Your Name], resident of [Address], wish to bring to your notice the following incident:

**Date of Incident**: [Date]
**Time**: [Time]  
**Place**: [Location]

**Details**: [Describe the incident clearly and chronologically]

**Witnesses** (if any): [Names and contact details]

**Evidence**: [List any evidence — photos, messages, recordings]

I request you to kindly take appropriate action against the accused as per law.

**Yours sincerely,**
[Your Name]
[Contact Number]
[Date]`
      };
    }

    res.json({
      success: true,
      response: {
        role: 'assistant',
        title: response.title,
        content: response.content,
        timestamp: new Date()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/legal/topics — Get available legal topics
router.get('/topics', (req, res) => {
  const topics = Object.entries(legalKnowledge).map(([key, value]) => ({
    key,
    title: value.title
  }));
  res.json({ success: true, topics });
});

module.exports = router;
