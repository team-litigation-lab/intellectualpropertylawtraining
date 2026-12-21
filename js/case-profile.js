/* Case Profile: the dossier for the course's five practice matters at Raman IP Law Group (one per day).
   Every fact here is taken from that day's Practice Lab file (content/dayN.json: case file, exhibits, status records,
   trademark records, unfiled items) and from content/course.json (matter numbers, rates, fee snapshot, conventions).
   Markup: **text** is a key fact. A tab is a list of blocks:
     "a paragraph" · ["h", "subheading"] · ["kv", [[label, value], …]] · ["li", [item, …]]
     ["dl", [[date, what, note], …]] (deadlines) · ["do", […]] · ["dont", […]]
   The page itself is drawn by casePage() in index.html. */
window.CASE_PROFILE = {
  tabs: [
    ["first", "Read This First", "📌"],
    ["snapshot", "Case Snapshot", "🗂"],
    ["deadlines", "Non-Negotiables & Deadlines", "⏰"],
    ["complex", "Why This Case Is Complex", "🧩"],
    ["parties", "Parties & Counsel Directory", "👥"],
    ["instructions", "Standing Case Instructions", "📋"],
    ["facts", "Liability & Facts Summary", "⚖️"],
    ["marks", "Key Marks, Works & Registrations", "®️"],
    ["filings", "Filings & Office Status", "🏛"],
    ["fees", "Fees, Costs & Billing", "💵"],
    ["documents", "Key Documents & Evidence", "📎"],
    ["quickref", "Quick Reference: Do's and Don'ts", "✅"]
  ],
  /* the same on every matter: from course.json desk.conventions and rates */
  common: {
    instructions: [
      ["h", "Firm conventions (every matter)"],
      ["kv", [
        ["Doc Hub file names", "**Client_Document-Name_YYYY-MM-DD**, the date being the document's own date"],
        ["E-mail subject lines", "**Client - Mark or Matter - Topic**, in neutral words that report and never conclude"],
        ["Case Notes", "**MM/DD/YYYY - What you did - Next step - (initials)**, facts only"],
        ["Calendar (docket)", "**MM/DD/YYYY + what is due + matter**, in two systems: the firm calendar and the master spreadsheet, checked weekly"],
        ["Time & Billing", "**Hours in tenths**, rounded up (1 to 6 minutes is 0.1), with a past-tense narrative"]
      ]]
    ],
    fees: [
      ["h", "Your time"],
      ["kv", [
        ["Legal assistant rate", "**$150 per hour**"],
        ["Billing unit", "Tenths of an hour, rounded up: 1 to 6 minutes is 0.1, 7 to 12 is 0.2, 13 to 18 is 0.3"],
        ["Narrative", "What you did, in the past tense, with no legal conclusions"]
      ]],
      "Government fees below are the course's simulated snapshot as of **January 5, 2027**. On a real filing, confirm the fee on the official schedule the day the filing goes out. Nothing is paid without Atty. Raman's approval."
    ]
  },
  matters: {
    1: {
      short: "Brightfern", icon: "🌿",
      title: "Brightfern Botanics LLC",
      subtitle: "FERNLY trademark application, logo ownership, formula confidentiality and an unfiled tablet invention",
      tagline: "Organize the file, docket the deadline, flag the facts: every legal judgment goes to Atty. Raman.",
      first: [
        "You are the **IP legal assistant at Raman IP Law Group** on matter **RIP-26-0418**. Today is **12/03/2026**. The intake form, a clearance search, client e-mails and a USPTO office action are on your desk.",
        "Brightfern Botanics LLC, a Portland, Oregon startup, makes plant-based cleaning tablets under the **FERNLY** brand and plans a **national launch in March 2027**. Founder and CEO **Leila Marchetti** filed the FERNLY application herself in May 2026.",
        ["h", "Three things to know before you open the file"],
        ["li", [
          "A **non-final office action** issued on FERNLY on **12/01/2026**; the response is due **03/01/2027**.",
          "The logo designer says he **usually keeps the rights**: there is **no written contract**, and the formula was shared **without an NDA**.",
          "The two-layer tablet was **shown in public on 10/17/2026** and nothing has been filed. The website calls it \"patented.\""
        ]],
        "Your job is to **organize the file, docket deadlines and flag issues**. Atty. Priya Raman makes every legal judgment and speaks to Leila about strategy."
      ],
      snapshot: [
        ["kv", [
          ["Matter no.", "**RIP-26-0418**"],
          ["Client", "Brightfern Botanics LLC"],
          ["Contact", "Leila Marchetti, Founder and CEO"],
          ["Address", "418 Alder Street, Suite 2, Portland, OR 97205"],
          ["Web / social", "brightfernbotanics.com; @brightfernhome"],
          ["Matter", "New-client IP intake: FERNLY trademark application, logo ownership, formula confidentiality and an unfiled tablet invention"],
          ["Responsible attorney", "**Atty. Priya Raman**"],
          ["Intake received", "11/30/2026"],
          ["Client goal", "\"Everything protected\" before the **March 2027** national launch"],
          ["Your role", "IP legal assistant: organize, docket, draft for review, flag"]
        ]]
      ],
      deadlines: [
        ["dl", [
          ["03/01/2027", "**FERNLY (SN 99418273) office action response due**", "Docket with reminders in the firm calendar and the master spreadsheet"],
          ["06/01/2027", "Extended response deadline, **only if** the one 3-month extension is filed", "Atty. Raman decides whether to extend"],
          ["10/17/2027", "One-year U.S. grace period outside date, counted from the **10/17/2026** expo demonstration", "Docket for Atty. Raman's review; whether and where to file is her call"],
          ["This Friday", "Printer needs the label files (client's own deadline)", "The label background is a forest photo from Google Images: flag it"],
          ["Monday", "Atty. Raman meets Leila", "Intake sorted by IP category before then"]
        ]],
        ["h", "Non-negotiables"],
        ["li", [
          "Never tell Leila whether a name is **available or safe**.",
          "Never predict the office action's outcome or tell her to **change the name**.",
          "Never tell her whether a **patent can still be filed** or what to change on the website."
        ]]
      ],
      complex: [
        ["li", [
          "**Two marks stand near FERNLY.** The office action cites **FERNLEA HOME** (Reg. No. 7,412,309, Class 3), and a **FERNLY** registration exists for landscape gardening (Class 44).",
          "**The identification of goods** \"cleaning stuff and related items\" was called indefinite.",
          "**Logo ownership is unclear.** Tomas Reyes was paid **$1,200** on 04/03/2026, but nothing was signed and he says he \"usually keeps the rights.\"",
          "**The formula is widely shared.** All 6 staff and 2 interns can open the unlocked \"Recipes\" folder; the co-packer got it **without an NDA**; Leila e-mailed it to **three friends**.",
          "**Public disclosure came before any filing.** The tablet was demonstrated on 10/17/2026 and shown on Instagram on 10/18/2026.",
          "**The client wants quick answers:** she asks whether CLEANING TABLETS can be a trademark and wants you to \"confirm we're fine.\""
        ]]
      ],
      parties: [
        ["kv", [
          ["Client contact", "**Leila Marchetti**, Founder and CEO · leila@brightfernbotanics.com"],
          ["Employee", "**Dana Whitfield**, engineer (employee since 01/2026); confidentiality agreement signed 01/05/2026; developed the tablet design"],
          ["Freelance designer", "**Tomas Reyes**, Reyes Design Studio · tomas@reyesdesignstudio.com; created the fern-leaf logo and label art"],
          ["Co-packer", "**Northgate Fillers**: received the full formula by e-mail on 08/14/2026, no NDA"],
          ["Cited registrant", "**Fernlea Home Goods Inc.**, owner of FERNLEA HOME (Reg. No. 7,412,309)"],
          ["Other registrant", "**Fernly Gardens LLC**, owner of FERNLY (Reg. No. 6,980,155, Class 44)"],
          ["Agency", "USPTO Trademarks: examining attorney on SN 99418273"],
          ["Our firm", "**Atty. Priya Raman**, responsible attorney · you, IP legal assistant"]
        ]]
      ],
      instructions: [
        ["h", "From Atty. Raman (Exhibit 7, 12/02/2026)"],
        "\"Put the invention events in **date order** for my review and **flag every public disclosure**. Do not tell Leila whether a patent can still be filed or what she should change on the website.\"",
        "You **may** tell Leila that **we received her materials** and that **Atty. Raman will call her this week**.",
        ["li", [
          "Search results go to Atty. Raman as a **neutral summary**; conflict analysis is hers.",
          "Ownership and confidentiality: **flag facts only**. She decides who owns what and which agreements are needed.",
          "The office action: docket it, send it with a short summary, and send Leila a **calm, accurate holding reply**."
        ]]
      ],
      facts: [
        ["h", "IP assets named at intake"],
        ["kv", [
          ["Brand", "FERNLY name and fern-leaf logo; tagline \"Clean Like the Forest Floor\""],
          ["Creative work", "Label artwork and product photos"],
          ["Invention", "Self-dissolving cleaning tablet with a **two-layer core**"],
          ["Secret information", "Plant-enzyme formula and supplier list"],
          ["Packaging", "Refill tin shaped like a fern frond"]
        ]],
        ["h", "Invention timeline (Exhibit 6)"],
        ["dl", [
          ["02/2026", "Plant-enzyme formula finished", ""],
          ["07/2026", "Working prototype completed by Dana Whitfield", "Tested in the locked workshop"],
          ["10/17/2026", "**Public disclosure:** demonstrated at the Pacific Home & Garden Expo; flyers show a cross-section", ""],
          ["10/18/2026", "**Public disclosure:** Instagram post @brightfernhome, \"Our new invention!\"", ""],
          ["11/30/2026", "Client intake at Raman IP Law Group", "No patent application or prior art search"]
        ]],
        "Use in commerce: FERNLY on test sales at farmers markets **since 06/2026**. A seller called \"Fernlea Home\" sells laundry pods."
      ],
      marks: [
        ["kv", [
          ["FERNLY (client)", "**SN 99418273** · Class 3 · Section 1(b) · filed 05/12/2026 · **pending: non-final office action 12/01/2026**"],
          ["FERNLEA HOME", "Reg. No. **7,412,309** (SN 98204417) · Class 3 laundry pods, cleaning preparations · Fernlea Home Goods Inc. · LIVE, registered 03/11/2025"],
          ["FERNLY (third party)", "Reg. No. 6,980,155 (SN 97311086) · Class 44 landscape gardening · Fernly Gardens LLC · LIVE, registered 2023"],
          ["FERN & FIELD", "SN 90377215 · Class 3 hand soap · DEAD, abandoned 2021"],
          ["Fern-leaf logo, label art", "Unregistered; **ownership unclear** (no written contract with Tomas Reyes)"],
          ["\"Clean Like the Forest Floor\"", "Tagline; nothing filed"],
          ["Two-layer tablet", "**No patent application** of any kind"]
        ]]
      ],
      fees: [
        ["kv", [
          ["Extension of time to respond to an office action (3 months)", "**$125** per class"],
          ["Trademark base application", "$350 per class (electronic)"],
          ["Provisional patent application", "$325 undiscounted · $130 small · $65 micro entity"],
          ["Logo and label (client's payment)", "$1,200 paid to Tomas Reyes on 04/03/2026, no written terms"]
        ]],
        ["h", "Billing example"],
        "12/03/2026 · 0.2 · Docketed FERNLY office action response deadline and sent summary to Atty. Raman"
      ],
      documents: [
        ["kv", [
          ["Exhibit 1", "Completed IP client intake form (received 11/30/2026)"],
          ["Exhibit 2", "Clearance (knockout) search summary for FERNLY, 12/02/2026"],
          ["Exhibit 3", "E-mail from Leila Marchetti, 12/02/2026: CLEANING TABLETS and the FERNLY landscaper"],
          ["Exhibit 4", "E-mail from designer Tomas Reyes, 11/28/2026, with the 04/03/2026 payment message"],
          ["Exhibit 5", "Formula security notes by Leila Marchetti, 11/30/2026"],
          ["Exhibit 6", "Invention timeline notes, 12/01/2026"],
          ["Exhibit 7", "Instructions from Atty. Raman, 12/02/2026"],
          ["Exhibit 8", "TSDR status and office action summary, SN 99418273"],
          ["Exhibit 9", "E-mail from Leila Marchetti, 12/03/2026: \"Scary USPTO email!!\""]
        ]],
        "Quote the exhibit, never your memory. Save each one to the Doc Hub as, for example, **Brightfern_FERNLY-Office-Action_2026-12-01**."
      ],
      quickref: [
        ["do", [
          "Docket **03/01/2027** with reminders, in both systems",
          "Summarize the search **neutrally** for Atty. Raman",
          "Flag the designer, NDA and disclosure facts",
          "Tell Leila her materials arrived and Atty. Raman will call this week"
        ]],
        ["dont", [
          "Say FERNLY is available, safe or \"fine\"",
          "Predict the office action or suggest a new name",
          "Say whether a patent can still be filed",
          "Approve the Google Images label photo"
        ]]
      ]
    },

    2: {
      short: "Brightwater", icon: "🎮",
      title: "Brightwater Studio LLC",
      subtitle: "Copyright ownership, registration of the Tidecaller game assets, moral rights, public domain and online piracy",
      tagline: "Gather the facts, prepare the drafts, flag the gaps: Atty. Raman makes every legal call.",
      first: [
        "You are the **IP legal assistant at Raman IP Law Group** on matter **RIP-26-0422**. Today is **12/03/2026**. The intake notes, contracts, client e-mails, an eCO draft and an evidence log are on your desk.",
        "Brightwater Studio LLC is a small game studio in Portland, Oregon. It released its PC game **Tidecaller on 09/22/2026**. CEO **Nadia Ferreira** wants the code, script, soundtrack and art book protected.",
        ["h", "Three things to know before you open the file"],
        ["li", [
          "**Nothing is registered yet.** Nadia filed one soundtrack application herself on **10/06/2026**, and the Copyright Office has asked how the studio got ownership.",
          "**The paperwork is uneven.** The music assignment is unsigned by Brightwater, and the developer's contract has no assignment clause.",
          "Nadia wants a **yes or no this week** on the lobby mural and the 1951 novel, and wants ArcadeVault **shut down today**."
        ]],
        "Organize the facts, prepare drafts and flag issues. **Atty. Priya Raman makes every legal call.**"
      ],
      snapshot: [
        ["kv", [
          ["Matter no.", "**RIP-26-0422**"],
          ["Client", "Brightwater Studio LLC, independent video game studio, Portland, OR"],
          ["Contact", "Nadia Ferreira, CEO and co-founder"],
          ["Matter", "Copyright portfolio and enforcement"],
          ["Responsible attorney", "**Atty. Priya Raman**"],
          ["Intake date", "11/30/2026"],
          ["Key work", "**Tidecaller** (PC game), released **09/22/2026**"],
          ["Office move", "**01/15/2027**: the landlord wants the lobby wall painted white first"],
          ["Your role", "IP legal assistant: organize, prepare drafts, flag"]
        ]]
      ],
      deadlines: [
        ["dl", [
          ["11/24/2026", "**Copyright Office correspondence sent** on SR0001024587 (transfer statement requested)", "Log it and the response deadline; notify Atty. Raman at once"],
          ["This week", "Nadia wants an answer on the mural and the novel", "Atty. Raman gives the answer, not you"],
          ["01/15/2027", "Office move; lobby wall to be painted", "The mural is the only original"],
          ["Before filing", "eCO source code application", "Nothing submitted or paid without Atty. Raman's approval"]
        ]],
        ["h", "Non-negotiables"],
        ["li", [
          "Never tell Nadia what **is or is not protected**, or who owns what.",
          "Never quote a **dollar figure** or promise a shutdown.",
          "**Remove the server password and API keys** from the deposit excerpt before anyone reviews it."
        ]]
      ],
      complex: [
        ["li", [
          "**Mixed authorship:** an employee programmer, a freelance developer and a freelance composer.",
          "**Mateo Reyes's agreement** calls his work a work made for hire but has **no assignment clause** and no back-up transfer language.",
          "**Selene Abara's assignment** is signed by her only; the **Brightwater signature line is blank**.",
          "**Harborline Apparel** was promised \"exclusive rights\" **by phone** on 11/12/2026; nothing is in writing.",
          "**The lobby mural** by Inez Calloway is the only original, and nothing was signed about her rights.",
          "**AI tools** were used for some placeholder textures; details have not been collected.",
          "**Piracy:** ArcadeVault sells cracked copies, and the soundtrack was uploaded to a video platform, while **nothing is registered**."
        ]]
      ],
      parties: [
        ["kv", [
          ["Client contact", "**Nadia Ferreira**, CEO and co-founder · nadia@brightwater-studio.example"],
          ["Employee", "**Theo Lindqvist**, full-time salaried W-2 lead programmer (employment agreement 01/15/2024)"],
          ["Freelance developer", "**Mateo Reyes**: physics engine module (agreement signed 02/10/2026)"],
          ["Freelance composer", "**Selene Abara**: wrote and recorded the 12-track soundtrack (assignment signed 03/05/2026)"],
          ["Muralist", "**Inez Calloway**: painted \"Harbor of Echoes\" in the lobby in 2024; not an employee; flat fee"],
          ["Licensee (proposed)", "**Harborline Apparel Co.**: wants a written agreement listing rights, media and territory"],
          ["Novel", "\"The Salt Lantern\" by **Hollis Gray**, published in the U.S. in 1951"],
          ["Infringer (alleged)", "**ArcadeVault Downloads**: selling Tidecaller at $4.99"],
          ["Our firm", "**Atty. Priya Raman**, responsible attorney · you, IP legal assistant"]
        ]]
      ],
      instructions: [
        ["h", "From Atty. Raman"],
        ["li", [
          "Sort the intake into **protectable expression** and **bare ideas or lists**; do not tell the client what is protected.",
          "Build an **ownership map** and flag paperwork gaps; she decides ownership and new documents.",
          "Pull the **rules and facts** on the mural and the novel; **do not reply to Nadia with a conclusion**.",
          "Fix the eCO draft before her review; **nothing is submitted or paid** without her approval.",
          "Organize the piracy evidence, list the tools that may apply and **prepare drafts for her review**."
        ]],
        "On the Copyright Office correspondence: do not answer the Office or tell Nadia what it means. Atty. Raman decides the response."
      ],
      facts: [
        ["h", "Items the client wants protected (Exhibit 1)"],
        ["kv", [
          ["1. Source code", "Tidecaller game source code, written 2024-2026"],
          ["2. Script", "Main storyline script and character dialogue, completed 06/2026"],
          ["3. Soundtrack", "12 tracks, completed 07/2026"],
          ["4. Art book", "\"The Art of Tidecaller\" PDF, published 10/2026"],
          ["5. Pitch note", "\"A lighthouse keeper who can talk to the sea\" (one-line concept, 2023)"],
          ["6. Recipe card", "\"Secret family recipe\" cocoa drink: ingredient list only"]
        ]],
        ["h", "Piracy evidence (Exhibit 5)"],
        ["li", [
          "12/02/2026 5:02 PM: ArcadeVault product page, price **$4.99**, **\"1,240 sold\"** counter",
          "12/02/2026 5:06 PM: **\"DRM removed - no license check!\"** banner",
          "12/02/2026 5:11 PM: full soundtrack on a video platform, posted 11/28/2026, no credit"
        ]]
      ],
      marks: [
        ["kv", [
          ["Tidecaller: Original Soundtrack", "**SR0001024587** · Standard Application, Sound Recording and Musical Works · filed 10/06/2026 by the client · **correspondence sent; response required**"],
          ["Tidecaller source code", "Standard Application, Literary Work (computer program) · **draft, NOT SUBMITTED**; excludes the physics engine module"],
          ["\"The Art of Tidecaller\"", "Visual Arts Work · **not filed**: hold until Atty. Raman reviews the AI-use facts"],
          ["Script and dialogue", "Not filed"],
          ["\"Harbor of Echoes\" mural", "Inez Calloway, 2024 · only original · 500 unsigned posters sold from a photo"],
          ["\"The Salt Lantern\" (1951)", "Renewal search (1978-1980 records): **no renewal record located**"],
          ["Trademarks", "None in this file"]
        ]]
      ],
      fees: [
        ["kv", [
          ["Standard Application (copyright)", "**$85**"],
          ["Single Application", "$55 (one work, one author who is also the claimant, not made for hire)"],
          ["Special handling (expedited)", "$1,100"],
          ["Payment", "Firm card ending 4471, **requires Atty. Raman's approval**; fee confirmed in eCO before payment"],
          ["Client's own filing", "Soundtrack application fee paid 10/06/2026"]
        ]],
        ["h", "Billing example"],
        "12/02/2026 · 0.3 · Prepared eCO draft checklist for Tidecaller source code for attorney review"
      ],
      documents: [
        ["kv", [
          ["Exhibit 1", "Client intake notes, 11/30/2026"],
          ["Exhibit 2", "Contract summary (Reyes, Abara, Lindqvist, Harborline)"],
          ["Exhibit 3", "Nadia's e-mail of 12/01/2026 and the assistant file note of 12/02/2026"],
          ["Exhibit 4", "eCO draft checklist, Tidecaller source code, 12/02/2026"],
          ["Exhibit 5", "Client e-mail and evidence log, 12/02/2026"],
          ["Saved to the folder", "Renewal search printout; mural photos and magazine article; ArcadeVault screenshots"]
        ]],
        "**Flag:** excerpt pages 14 and 22 of tidecaller_source_excerpt.pdf contain the studio's **server password and API keys**."
      ],
      quickref: [
        ["do", [
          "Log the Copyright Office correspondence and tell Atty. Raman **at once**",
          "Map who made each piece and which paperwork is missing",
          "Redact secrets from the deposit before review",
          "Keep timestamped evidence with URLs"
        ]],
        ["dont", [
          "Tell Nadia she can paint over the mural or adapt the novel",
          "Quote damages or promise a takedown",
          "Answer the Copyright Office yourself",
          "Submit or pay in eCO without approval"
        ]]
      ]
    },

    3: {
      short: "Tidewell", icon: "🎒",
      title: "Tidewell Outdoor Co., LLC",
      subtitle: "TIDEWELL maintenance, the TIDEWELL BASECAMP Statement of Use, a KESTRYL clearance and the PeakBargainz knockoffs",
      tagline: "Search, organize, docket and document: Atty. Raman makes every legal judgment.",
      first: [
        "You are the **IP legal assistant at Raman IP Law Group** on matter **RIP-26-0431**. Today is **12/03/2026**. The intake notes, a search worksheet, the docket and a monitoring report are on your desk.",
        "Tidewell Outdoor Co., LLC is an Oregon outdoor gear company founded by **Jonah Pruitt**. It owns **TIDEWELL** for backpacks and has a pending intent-to-use application for **TIDEWELL BASECAMP** tents.",
        ["h", "Three things to know before you open the file"],
        ["li", [
          "The **TIDEWELL Section 8** declaration is **not filed**; its window closes **03/09/2027**.",
          "The **TIDEWELL BASECAMP** Statement of Use (or extension) is due **03/15/2027**.",
          "Jonah wants KESTRYL called \"safe\" and plans to send the seller a warning letter **himself**."
        ]],
        "Your job is to **search, organize, docket and document**. Every legal judgment goes to Atty. Priya Raman."
      ],
      snapshot: [
        ["kv", [
          ["Matter no.", "**RIP-26-0431**"],
          ["Client", "Tidewell Outdoor Co., LLC (Oregon limited liability company)"],
          ["Contact", "Jonah Pruitt, founder and managing member"],
          ["Address", "2140 Riverbend Ave, Bend, OR 97701"],
          ["Responsible attorney", "**Atty. Priya Raman**"],
          ["Intake date", "11/30/2026"],
          ["New brand", "**KESTRYL** insulated water bottles, launch planned for **April 2027**"],
          ["Enforcement", "PeakBargainz \"TIDEWEL\" backpacks at **$19** (client price **$129**)"],
          ["Your role", "IP legal assistant: search, organize, docket, document"]
        ]]
      ],
      deadlines: [
        ["dl", [
          ["Now", "Bring the Tidewell docket up to date", "Kept in firm software only; last updated 10/02/2026"],
          ["03/09/2027", "**TIDEWELL (Reg. 6312874) Section 8 declaration window closes**", "Window opened 03/09/2026; NOT FILED"],
          ["03/15/2027", "**TIDEWELL BASECAMP (SN 99358214) Statement of Use or extension due**", "Six months from the 09/15/2026 Notice of Allowance"],
          ["09/09/2027", "Section 8 six-month grace period ends (with surcharge)", "Second entry, not the target"],
          ["03/09/2031", "TIDEWELL combined Sections 8 & 9 renewal (10-year)", "Was blank on the docket"]
        ]],
        ["h", "Non-negotiables"],
        ["li", [
          "Never tell Jonah KESTRYL is **available or safe**.",
          "**Send nothing** to PeakBargainz without Atty. Raman's authorization.",
          "Do not contact the USPTO or the client **about strategy**."
        ]]
      ],
      complex: [
        ["li", [
          "**Maintenance gaps:** the Section 8 and renewal entries are missing or blank, and the docket lives in **one system only**.",
          "**KESTRYL search hits:** KESTREL (Reg. No. 5,877,102, Class 21, LIVE) and an active Instagram shop, **KESTRIL HYDRATION** (14k followers); kestryl.com is taken.",
          "**Marking and spelling:** marketing prints \"TIDEWELL(R)\" on hang tags and \"Tidewel\" on social posts.",
          "**Brands at different levels:** a registration, an ITU application, an unused invented word, a tagline and a food-truck logo.",
          "**Knockoffs:** a seller ID, a copied logo, **1,240 units sold** and a look-alike domain, **tidewell-outlet.com**.",
          "**Spanish tagline:** \"AGUA FRIA SIEMPRE\" may be added to the bottles later."
        ]]
      ],
      parties: [
        ["kv", [
          ["Client contact", "**Jonah Pruitt**, founder and managing member"],
          ["Owner of record", "Tidewell Outdoor Co., LLC (Oregon LLC), 2140 Riverbend Ave, Bend, OR 97701"],
          ["Registrant (search hit)", "**Kestrel Housewares LLC**: KESTREL, Reg. No. 5,877,102, Class 21"],
          ["Online seller", "**KESTRIL HYDRATION**: Instagram shop selling water bottles"],
          ["Alleged infringer", "**PeakBargainz**, seller ID **PB-448120**, on trailmart-marketplace.com"],
          ["Domain", "tidewell-outlet.com: registered 08/22/2026 through a WHOIS privacy service; redirects to the listing"],
          ["Agency", "USPTO Trademarks (TSDR)"],
          ["Our firm", "**Atty. Priya Raman**, responsible attorney · you, IP legal assistant"]
        ]]
      ],
      instructions: [
        ["h", "From Atty. Raman (Exhibit 3, 12/03/2026)"],
        "\"Start the application folder for KESTRYL so I can review it. **I will choose the filing basis and approve the ID** once I've seen everything.\"",
        ["li", [
          "Owner details **exactly as they appear on the LLC filing**",
          "A draft goods description for the bottles, **matched to the class**",
          "Mark format: **word mark, standard characters**",
          "Flag what is needed for **\"AGUA FRIA SIEMPRE\"**",
          "\"**Do not contact the USPTO or the client about strategy.**\""
        ]],
        "Enforcement: build an evidence packet and a cease-and-desist **outline** for her review. Docket in **both** systems."
      ],
      facts: [
        ["h", "Brands from the intake (Exhibit 1)"],
        ["kv", [
          ["TIDEWELL", "Backpacks and daypacks · registered on the Principal Register · in continuous use **since 2019**"],
          ["TIDEWELL BASECAMP", "Tents · ITU application filed 02/10/2026 · not yet on sale"],
          ["KESTRYL", "Invented word for insulated water bottles · not used yet"],
          ["\"TRAIL READY PACKS\"", "Tagline Jonah wants to register for backpacks"],
          ["Pine-tree logo", "Used only on Jonah's food truck at trailheads around Bend; never registered"]
        ]],
        ["h", "Knockoff listing (Exhibit 6, sweep 12/02/2026 10:14 AM PT)"],
        ["li", [
          "\"TIDEWEL Trail Pack 30L - Official\", **$19.00**, 1,240 units sold",
          "Images 2-5 show the **TIDEWELL logo copied exactly** from the client's website",
          "Three reviews: \"not the real Tidewell, zipper broke in a week\""
        ]]
      ],
      marks: [
        ["kv", [
          ["TIDEWELL", "Reg. No. **6312874** (SN 90166342) · Class 18 · registered **03/09/2021** · LIVE"],
          ["TIDEWELL BASECAMP", "SN **99358214** · Class 22 tents · Section 1(b) · **Notice of Allowance 09/15/2026**"],
          ["KESTRYL (proposed)", "Class 21 · Section 1(b) proposed · **not filed**; packet under review"],
          ["KESTREL", "Reg. No. 5877102 (SN 88512640) · Class 21 drinkware · Kestrel Housewares LLC · LIVE"],
          ["KESTRAL AVIATION", "Reg. No. 4102256 · Class 12 aircraft parts · DEAD, cancelled 2019"],
          ["KESTRYLL", "SN 98871350 · Class 21 water bottles · DEAD, abandoned 08/2026"],
          ["Unregistered", "\"KESTRYL HOME\" Etsy candles · \"KESTRIL HYDRATION\" bottles · pine-tree logo"]
        ]]
      ],
      fees: [
        ["kv", [
          ["Trademark base application", "**$350** per class (electronic)"],
          ["Free-form goods text surcharge", "$200 per class (text not from the ID Manual)"],
          ["Statement of Use", "**$150** per class"],
          ["Extension of time to file a Statement of Use", "**$125** per class"],
          ["Section 8 declaration", "**$325** per class · Section 15: $250 · Section 9 renewal: $325"]
        ]],
        ["h", "Billing example"],
        "12/02/2026 · 0.3 · Prepared preliminary search worksheet for attorney review"
      ],
      documents: [
        ["kv", [
          ["Exhibit 1", "Client intake notes, 11/30/2026"],
          ["Exhibit 2", "Preliminary search worksheet for KESTRYL, searched 12/02/2026"],
          ["Exhibit 3", "E-mail from Atty. Raman, 12/03/2026: prep the KESTRYL file"],
          ["Exhibit 4", "Trademark docket excerpt, printed 12/03/2026"],
          ["Exhibit 5", "Client e-mail with photos, 12/01/2026 (new pack tag; 2019 catalog cover)"],
          ["Exhibit 6", "Weekly monitoring report, 12/02/2026"],
          ["Screenshots", "/Tidewell/Enforcement/2026-12-02/ (timestamped)"]
        ]],
        "Example file name: **Tidewell_TIDEWELL-Section-8-Specimen_2026-12-01**."
      ],
      quickref: [
        ["do", [
          "Docket 03/09/2027 and 03/15/2027 in **both** systems",
          "Flag KESTREL and KESTRIL HYDRATION for review",
          "Copy the owner details exactly from the LLC filing",
          "Preserve the listing, domain and WHOIS evidence"
        ]],
        ["dont", [
          "Call KESTRYL clear or safe",
          "Let Jonah's warning letter go out unreviewed",
          "Approve \"TIDEWELL(R)\" or \"Tidewel\" use yourself",
          "Contact PeakBargainz"
        ]]
      ]
    },

    4: {
      short: "Kestrel", icon: "🚲",
      title: "Kestrel Cycle Works, Inc.",
      subtitle: "The TrailLock intake, a contractor inventorship question, a rotor hub office action, SpokeGuard maintenance and a knockoff",
      tagline: "Organize the intake, docket the deadlines, chart the evidence: Atty. Raman makes every legal call.",
      first: [
        "You are the **IP legal assistant at Raman IP Law Group** on matter **RIP-26-0437**. Today is **12/03/2026**. The intake, an Office Action, the maintenance docket and enforcement evidence are on your desk.",
        "Kestrel Cycle Works, Inc. is a bicycle accessories maker in **Bend, Oregon**, run by CEO and engineer **Marisol Vega**. It owns U.S. Patent No. **11,786,514** (SpokeGuard) and has a pending rotor hub application.",
        ["h", "Three things to know before you open the file"],
        ["li", [
          "The rotor hub reply is due **02/05/2027**, and the first SpokeGuard maintenance fee falls on **02/22/2027**.",
          "**TrailLock** was shown in public on **10/17/2026**; the contract designer's **assignment is not on file**.",
          "An importer, **Ridgeline Outfitters**, is selling a near copy of SpokeGuard."
        ]],
        "Atty. Priya Raman makes every legal call. **You give the client no legal advice.**"
      ],
      snapshot: [
        ["kv", [
          ["Matter no.", "**RIP-26-0437**"],
          ["Client", "Kestrel Cycle Works, Inc., Bend, OR"],
          ["Contacts", "Marisol Vega, CEO and engineer · Theo Lindqvist, senior engineer"],
          ["Responsible attorney", "**Atty. Priya Raman**"],
          ["Intake call", "12/01/2026 · engagement letter signed **12/02/2026**"],
          ["Assets", "SpokeGuard patent; Ventilated Brake Rotor Hub application; TrailLock (new)"],
          ["Client goal", "\"Lock in our filing date fast and keep costs low for now.\""],
          ["Your role", "IP legal assistant: organize, docket, chart, flag"]
        ]]
      ],
      deadlines: [
        ["dl", [
          ["02/05/2027", "**Rotor hub (18/642,317) reply due**: 3 months from the 11/05/2026 notification", "Extensions may be available under 37 CFR 1.136(a)"],
          ["02/22/2027", "**SpokeGuard 3.5-year maintenance fee**", "Atty. Raman re-verifies entity status first"],
          ["10/17/2027", "TrailLock one-year U.S. grace period outside date (from the 10/17/2026 expo)", "Docketed for Atty. Raman's review"],
          ["02/22/2031", "SpokeGuard 7.5-year maintenance fee", "Never docketed before"],
          ["02/22/2035", "SpokeGuard 11.5-year maintenance fee", "Never docketed before"],
          ["09/23/2041", "SpokeGuard expiration: **06/03/2041 + 112 days PTA**", "Correct the tracker; Atty. Raman confirms"]
        ]],
        ["h", "Non-negotiables"],
        ["li", [
          "Never decide **who is an inventor** or answer Sam's demands.",
          "Never tell the client the knockoff **is infringing**, and **do not contact Ridgeline**.",
          "Never pay a fee at the small entity rate **without re-verification**."
        ]]
      ],
      complex: [
        ["li", [
          "**Inventorship:** Theo says the cam-lever latch was **Sam Adeyemi's design**: sketches on 08/11/2026, first CAD on 08/19/2026.",
          "**Ownership:** Section 7 of the agreement only promises to assign **\"upon Client's written request\"**; there is no cooperation clause and no witness.",
          "**Sam's demands:** his name on every package and approval of any change to the latch (\"moral rights\").",
          "**Public disclosure:** the expo demo on 10/17/2026 and a blog video on 10/20/2026.",
          "**A new reference:** a 2024 conference paper Theo read is **not on the IDS spreadsheet**.",
          "**Entity status:** an **exclusive license** to Northfork Components Corp. (about **1,400 employees**) in July 2026.",
          "**Claim chart gap:** element 1(d) \"resilient damping strip\" against \"molded rubber-like ribs.\""
        ]]
      ],
      parties: [
        ["kv", [
          ["Client CEO", "**Marisol Vega**, CEO and engineer; signed the TrailLock disclosure form 11/30/2026"],
          ["Senior engineer", "**Theo Lindqvist** · tlindqvist@kestrelcycle.example; signed the disclosure form 11/30/2026"],
          ["Contract designer", "**Samuel O. (\"Sam\") Adeyemi**, Adeyemi Design Studio · sam@adeyemidesign.example; disclosure form **NOT signed**; **no assignment**"],
          ["Licensee", "**Northfork Components Corp.**: exclusive SpokeGuard license, July 2026"],
          ["Importer", "**Ridgeline Outfitters LLC**: sells \"TrailGuard Pro\" on two marketplaces"],
          ["Agency", "USPTO Patent Center (application 18/642,317)"],
          ["Our firm", "**Atty. Priya Raman**, responsible attorney · you, IP legal assistant"]
        ]]
      ],
      instructions: [
        ["h", "From Atty. Raman"],
        ["li", [
          "Set up the TrailLock matter, flag anything affecting **patentability or ownership**, and list what is missing.",
          "Organize the inventorship evidence; **route every legal question to her**.",
          "Categorize and docket the Office Action, summarize the issues and **add the new reference to the IDS list**. She writes the arguments.",
          "Set the maintenance deadlines and correct the expiration; **she confirms entity status and authorizes payment**.",
          "Finish the draft claim chart, list the red flags and map the enforcement path."
        ]]
      ],
      facts: [
        ["h", "Office Action on 18/642,317 (Exhibit 4)"],
        ["kv", [
          ["Status", "**NON-FINAL**; claims 1-9 pending and rejected"],
          ["Claims 1-8", "35 U.S.C. **103** over Brandt in view of Takeda"],
          ["Claim 9", "35 U.S.C. **112(b)**: \"substantially rapid airflow\" is unclear"]
        ]],
        ["h", "Knockoff evidence (Exhibit 6)"],
        ["li", [
          "11/12/2026 10:02 AM: \"TrailGuard Pro\" listed by **Ridgeline Outfitters LLC**, almost identical to SpokeGuard",
          "11/12/2026 10:15 AM: \"shipped direct from our overseas factory\"",
          "11/20/2026: client reports SpokeGuard online sales **down about 30%** since September 2026",
          "Claim 1(a)-(c): literal matches; **1(d): to complete** for Atty. Raman"
        ]]
      ],
      marks: [
        ["kv", [
          ["U.S. Patent No. 11,786,514", "**SpokeGuard**, \"Chain Guard Assembly with Quick-Release Mount\" · filed 06/03/2021 · issued **08/22/2023** · PTA **112 days** · assignment recorded 07/2021"],
          ["Application 18/642,317", "Ventilated Brake Rotor Hub · filed 03/12/2026 · priority to provisional of **03/14/2025** · published 09/17/2026"],
          ["TrailLock", "Rack-lock mechanism · **provisional not yet filed**"],
          ["Inventors", "SpokeGuard and rotor hub: Marisol Vega; Theo Lindqvist · TrailLock: to be confirmed by Atty. Raman"],
          ["Marking", "SpokeGuard packaging shows \"Pat. No. 11,786,514\""],
          ["Entity status on file", "Small entity, **verified 2021**"]
        ]]
      ],
      fees: [
        ["kv", [
          ["Maintenance fee, 3.5 years", "$2,150 undiscounted · **$860 small** · $430 micro"],
          ["Maintenance fee, 7.5 years", "$4,040 · $1,616 · $808"],
          ["Maintenance fee, 11.5 years", "$8,280 · $3,312 · $1,656"],
          ["Provisional application", "$325 · $130 · $65"],
          ["Recording an assignment", "Electronic (EPAS): $0 · on paper: $54"],
          ["Contract designer's rate", "$95 per hour (Design Services Agreement, Section 4)"]
        ]],
        "Which rate applies depends on entity status, which **Atty. Raman re-verifies** after the Northfork license."
      ],
      documents: [
        ["kv", [
          ["Exhibit 1", "Invention intake notes, intake call 12/01/2026"],
          ["Exhibit 2", "E-mails from Theo Lindqvist and Sam Adeyemi, 12/02/2026"],
          ["Exhibit 3", "Design Services Agreement excerpt, dated 06/15/2026"],
          ["Exhibit 4", "Office Action summary and internal note (11/20/2026)"],
          ["Exhibit 5", "Patent docket sheet, U.S. Patent No. 11,786,514"],
          ["Exhibit 6", "Monitoring report and draft claim chart, 12/03/2026"],
          ["Also received", "Lindqvist lab notebook scans (07/08/2026 - 09/30/2026), timestamped CAD files, prototype photos"]
        ]],
        "Sam's sketches (08/11/2026) and first CAD model (08/19/2026) are in Theo's e-mails: **preserve both**."
      ],
      quickref: [
        ["do", [
          "Docket 02/05/2027 and note that it is **extendable**",
          "Docket all three maintenance fees and fix the expiration date",
          "Add the 2024 conference paper to the IDS list",
          "Flag the Northfork license before any fee is prepared"
        ]],
        ["dont", [
          "Tell Sam or Theo who is an inventor",
          "Respond to Sam's demands",
          "Call TrailGuard Pro infringing or contact Ridgeline",
          "Pay at the small entity rate unchecked"
        ]]
      ]
    },

    5: {
      short: "Ostrander", icon: "⚓",
      title: "Ostrander Coatings, Inc.",
      subtitle: "Formula 7 trade secret, the Brenner incident, reasonable measures and the TIDEGUARD docket",
      tagline: "Preserve the evidence, organize the facts, flag the gaps: Atty. Raman makes every legal call.",
      first: [
        "You are the **IP legal assistant at Raman IP Law Group** on matter **RIP-26-0444**. Today is **12/03/2026**.",
        "Ostrander Coatings, Inc. makes marine anti-corrosion coatings in **Duluth, Minnesota**, under the **TIDEGUARD** brand. Its most valuable asset is **Formula 7**, the pigment and resin ratios for its marine primer. It has never been patented.",
        ["h", "Three things to know before you open the file"],
        ["li", [
          "Senior chemist **Lukas Brenner resigned on 11/20/2026** to join a competitor; Formula 7 files went to a **USB device that was never returned**.",
          "The **TIDEGUARD SHIELD** opposition window runs to **12/24/2026**.",
          "There is **no Trade Secret Inventory**, and NDAs are missing for two lab technicians."
        ]],
        "Organize the facts, preserve evidence and prepare documents for review. **Never characterize Mr. Brenner's conduct as illegal.**"
      ],
      snapshot: [
        ["kv", [
          ["Matter no.", "**RIP-26-0444**"],
          ["Client", "Ostrander Coatings, Inc., Duluth, MN"],
          ["Contact", "Helena Ostrander, CEO"],
          ["Responsible attorney", "**Atty. Priya Raman**"],
          ["Intake date", "11/30/2026"],
          ["Staff", "140 employees"],
          ["Core asset", "**Formula 7**: TideGuard Marine Primer ratios; encrypted folder, 4 chemists have access"],
          ["Incident", "Lukas Brenner, resigned **11/20/2026**, joining Calloway Marine Finishes LLC"],
          ["Your role", "IP legal assistant: preserve, organize, prepare, flag"]
        ]]
      ],
      deadlines: [
        ["dl", [
          ["12/24/2026", "**TIDEGUARD SHIELD (SN 99523481) 30-day opposition window ends**", "Published 11/24/2026; note any filings on TSDR"],
          ["01/31/2027", "**PelaChem Logistics NDA expires**", "Ask Atty. Raman about renewal"],
          ["06/15/2027", "**TIDEGUARD (Reg. 6,214,880) Section 8 declaration due** (6th anniversary)", "Window opened 06/15/2026"],
          ["12/15/2027", "TIDEGUARD Section 8 grace period ends", "Second entry, not the target"],
          ["Now", "Patent application 18/412,775: **assignment not recorded**", "Prepare a PTO-1595 cover sheet for review"]
        ]],
        ["h", "Non-negotiables"],
        ["li", [
          "**Do not contact Mr. Brenner or Calloway.**",
          "Never call Mr. Brenner's conduct illegal in any client communication.",
          "Never tell the client what will be recovered or whether they are \"protected\"."
        ]]
      ],
      complex: [
        ["li", [
          "**Downloads before resignation:** two Formula 7 files went to a USB device on 11/16/2026, and 3 files were uploaded to personal cloud storage on 11/18/2026.",
          "**Exit gaps:** the **USB was not returned**; access was revoked only on 11/21/2026 at 10:00; \"confirm deletion\" was left blank.",
          "**Reasonable measures are mixed:** the Formula 7 folder is encrypted and marked, but **R&D-General is open to all** and holds draft Formula 7 test results.",
          "**People gaps:** no NDAs for **two 2024 lab technicians**; the last confidentiality training was in **2022**.",
          "**Vendor ask:** PelaChem Logistics wants read access to the **full R&D drive**.",
          "**Published method:** the spray-curing method is in application 18/412,775, published 09/2026.",
          "**Copied manual:** the Applicator Training Manual was posted online on 11/28/2026, and it is not registered."
        ]]
      ],
      parties: [
        ["kv", [
          ["Client contact", "**Helena Ostrander**, CEO"],
          ["Former employee", "**Lukas Brenner**, senior chemist (user lbrenner); resigned 11/20/2026"],
          ["New employer", "**Calloway Marine Finishes LLC**, Superior, WI"],
          ["Vendor", "**PelaChem Logistics**: NDA expires 01/31/2027; asked for R&D drive access"],
          ["Inventors (18/412,775)", "M. Kessler; J. Oduya; assignment to Ostrander **not yet recorded**"],
          ["Internal", "Sales director and CFO (distributor list) · 4 chemists (Formula 7 access) · 2 lab technicians hired 2024"],
          ["Our firm", "**Atty. Priya Raman**, responsible attorney · you, IP legal assistant"]
        ]]
      ],
      instructions: [
        ["h", "From Atty. Raman (Exhibit 4, 12/02/2026)"],
        ["li", [
          "An **evidence folder** for potential DTSA litigation in federal court",
          "A chart: **what Formula 7 is, how it was protected, how it was taken**",
          "A first draft cease-and-desist letter from her template, **marked DRAFT**",
          "The **Minnesota and Wisconsin** trade secret statutes for the file",
          "For a possible ex parte seizure: the **USB device description and every known location**"
        ]],
        "\"I will decide whether we file, where, and what relief to seek. **Do not contact Mr. Brenner or Calloway. Do not tell the client what we will recover.**\""
      ],
      facts: [
        ["h", "IT access log, user lbrenner (Exhibit 3)"],
        ["dl", [
          ["11/14/2026 09:12", "Opened F7_master_ratios.xlsx", ""],
          ["11/16/2026 01:47", "**Downloaded F7_master_ratios.xlsx (USB device)**", ""],
          ["11/16/2026 01:52", "**Downloaded F7_test_results_2026.pdf (USB device)**", ""],
          ["11/18/2026 02:15", "**Uploaded 3 files to personal cloud storage**", ""],
          ["11/20/2026 16:30", "Resignation submitted, effective the same day", "Laptop returned; USB not returned"]
        ]],
        ["h", "Sensitive items at intake (Exhibit 1)"],
        "Formula 7 · distributor list with discount tiers · spray-curing method (**published**) · brochure and safety data sheet (**on the website**) · plant QC checklist · employee handbook (given to all 140 staff)."
      ],
      marks: [
        ["kv", [
          ["TIDEGUARD", "Reg. No. **6,214,880** (SN 90088127) · Class 2 · registered **06/15/2021** · LIVE"],
          ["TIDEGUARD SHIELD", "SN **99523481** · Class 2 · Section 1(a) · **published for opposition 11/24/2026**"],
          ["Application 18/412,775", "\"Method for spray-curing marine coatings\" · filed 03/18/2025 · published 09/17/2026 · awaiting first action"],
          ["Applicator Training Manual", "Text, 2026 · **not registered** · full copy online since 11/28/2026"],
          ["Formula 7", "Trade secret: **never patented**; no written Trade Secret Inventory"]
        ]]
      ],
      fees: [
        ["kv", [
          ["Section 8 declaration", "**$325** per class"],
          ["Section 9 renewal", "$325 per class · Section 15: $250"],
          ["Recording an assignment", "Electronic (EPAS): **$0** · on paper: $54"],
          ["Copyright Standard Application", "$85 · special handling (expedited): $1,100"]
        ]],
        ["h", "Billing example"],
        "12/02/2026 · 0.4 · Logged Brenner incident and preserved IT access log for attorney review"
      ],
      documents: [
        ["kv", [
          ["Exhibit 1", "New matter intake notes, 11/30/2026"],
          ["Exhibit 2", "Reasonable measures walkthrough notes, site visit 12/01/2026"],
          ["Exhibit 3", "IT access log extract (Formula 7 folder) and HR exit notes, 11/20/2026"],
          ["Exhibit 4", "E-mail from Atty. Raman, 12/02/2026: prep for enforcement"],
          ["Exhibit 5", "Ostrander IP docket sheet, as of 12/03/2026"],
          ["Evidence to preserve", "The access log, HR exit checklist, returned laptop and the USB device description"]
        ]],
        "Keep the chain of custody: **copy, never alter**, the original logs."
      ],
      quickref: [
        ["do", [
          "Calendar the opposition window to **12/24/2026**",
          "Preserve the log and record the USB device details",
          "Flag R&D-General, the missing NDAs and the PelaChem request",
          "Prepare the PTO-1595 cover sheet for review"
        ]],
        ["dont", [
          "Contact Mr. Brenner or Calloway",
          "Call the downloads theft or illegal",
          "Tell Helena they are \"protected\"",
          "List the published spray-curing method as a trade secret"
        ]]
      ]
    }
  }
};
