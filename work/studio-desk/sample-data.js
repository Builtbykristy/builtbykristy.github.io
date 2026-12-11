// Made-up studio data for the portfolio demo, in the same shape as the private dashboard's sheet.
// Every business, person, email and amount is invented. Dates are set around today so the demo never goes stale.
(() => {
  const T = new Date(); T.setHours(0, 0, 0, 0);
  const D = n => { const d = new Date(T); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };
  const M = (back, day) => { const d = new Date(T.getFullYear(), T.getMonth() - back, Math.min(day, 28)); return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };
  const mon = back => new Date(T.getFullYear(), T.getMonth() - back, 1).toLocaleDateString("en-US", { month: "short" });
  const care = (id, tier, price, back, day) => ["" + M(back, day), id, "", "Retainer", `${tier} care, ${mon(back)}`, "$" + price, "PayPal", "Paid", M(back, day)];

  window.SAMPLE_SHEET = {
    Clients: [
      ["Client ID","Business name","Contact name","Email","Phone","City","Industry","Lead source","Service type","Care tier","Status","Drive folder"],
      ["C-001","Pinecrest Plumbing","Dana W.","dana@example.com","(555) 010-0101","Austin, TX","Plumbing","Referral","Care plan","Growth","Active"],
      ["C-002","Coastline Comfort Air","Marcus L.","marcus@example.com","(555) 010-0102","Tampa, FL","HVAC","Cold call","Care plan","Priority","Active"],
      ["C-003","Juniper Family Dental","Dr. Priya N.","priya@example.com","(555) 010-0103","Phoenix, AZ","Dentist","Cold call","Standalone","","Active"],
      ["C-004","Redfern Chiropractic","Owen T.","owen@example.com","(555) 010-0104","Denver, CO","Chiropractor","Facebook","Care plan","Basic","Active"],
      ["C-005","Solenne Skin Studio","Ava R.","ava@example.com","(555) 010-0105","Scottsdale, AZ","Med spa","Referral","Standalone","","Lead"],
      ["C-006","Ridgeback Roofing","Cole D.","cole@example.com","(555) 010-0106","Boise, ID","Roofing","Cold call","Standalone","","Lead"],
      ["C-007","Bright Wire Electric","Lena M.","lena@example.com","(555) 010-0107","Orlando, FL","Electrician","Website","Care plan","Growth","Past"],
      ["C-008","Fieldstone Lawn Care","Hector S.","hector@example.com","(555) 010-0108","Raleigh, NC","Landscaping","Cold call","Standalone","","Lead"],
      ["C-009","Harborview Pet Clinic","Jules K.","jules@example.com","(555) 010-0109","Savannah, GA","Veterinary","Referral","Care plan","Basic","Active"]
    ],
    Projects: [
      ["Project ID","Client ID","Business name","Package","Package price ($)","Add-ons ($)","Total price ($)","Stage","Start date","Target launch","Launched on","Days late","Next action","Contract status","Contract link","Paid so far ($)","Balance ($)","Deposit amount ($)"],
      ["P-001","C-001","Pinecrest Plumbing","Multi-page website","$1,500","$150","$1,650","Build",D(-17),D(9),"","-","Send homepage preview","Signed","https://example.com/signed.pdf","$825","$825","$825"],
      ["P-002","C-002","Coastline Comfort Air","Fully custom website","$2,500","$300","$2,800","Review",D(-31),D(2),"","-","Client feedback, round 2","Signed","https://example.com/signed.pdf","$1,400","$1,400","$1,400"],
      ["P-003","C-003","Juniper Family Dental","Multi-page website","$1,500","$0","$1,500","Content in",D(-10),D(-3),"","3","Chase team photos and bios","Signed","https://example.com/signed.pdf","$750","$750","$750"],
      ["P-004","C-004","Redfern Chiropractic","1-page funnel","$650","$0","$650","Launched",M(2,14),M(1,4),M(1,6),"2","Monthly check","Signed","https://example.com/signed.pdf","$650","$0","$325"],
      ["P-005","C-005","Solenne Skin Studio","Multi-page website","$1,500","$200","$1,700","Proposal sent","",D(50),"","-","Follow up Thursday","Sent","","$0","$1,700","$850"],
      ["P-006","C-006","Ridgeback Roofing","1-page funnel","$650","$0","$650","Discovery call","",D(35),"","-","Call booked, send questions","Not sent","","$0","$650","$325"],
      ["P-007","C-007","Bright Wire Electric","1-page website","$650","$100","$750","Launched",M(4,5),M(3,1),M(4,27),"-","","Signed","https://example.com/signed.pdf","$750","$0","$375"],
      ["P-008","C-008","Fieldstone Lawn Care","1-page funnel","$650","$0","$650","Lead","","","","-","Send sample design","Not sent","","$0","$650","$325"],
      ["P-009","C-009","Harborview Pet Clinic","1-page website","$650","$125","$775","Launched",M(3,8),M(2,2),M(2,1),"-","Add holiday hours","Signed","https://example.com/signed.pdf","$775","$0","$388"]
    ],
    Payments: [
      ["Date paid","Client ID","Project ID","Type","Description","Amount ($)","Method","Status","Due date","Pay link"],
      [M(4,5),"C-007","P-007","Deposit","50% deposit","$375","Card","Paid",M(4,5)],
      [M(4,27),"C-007","P-007","Final","50% final","$375","Card","Paid",M(4,27)],
      [M(3,8),"C-009","P-009","Deposit","50% deposit","$388","PayPal","Paid",M(3,8)],
      care("C-007","Growth",99,3,20),
      [M(2,1),"C-009","P-009","Final","50% final","$387","PayPal","Paid",M(2,1)],
      [M(2,14),"C-004","P-004","Deposit","50% deposit","$325","PayPal","Paid",M(2,14)],
      care("C-007","Growth",99,2,20), care("C-009","Basic",49,2,2),
      [M(1,6),"C-004","P-004","Final","50% final","$325","PayPal","Paid",M(1,6)],
      [M(1,10),"C-002","P-002","Deposit","50% deposit","$1,400","Bank transfer","Paid",M(1,10)],
      care("C-009","Basic",49,1,2), care("C-004","Basic",49,1,6),
      [D(-17),"C-001","P-001","Deposit","50% deposit","$825","Bank transfer","Paid",D(-17)],
      [D(-10),"C-003","P-003","Deposit","50% deposit","$750","Card","Paid",D(-10)],
      care("C-009","Basic",49,0,2), care("C-004","Basic",49,0,6),
      ["","C-007","","Hourly edit","2 hrs of edits","$100","","Overdue",D(-11),"https://example.com/pay"],
      ["","C-002","P-002","Final","50% final","$1,400","","Due",D(2),"https://example.com/pay"],
      ["","C-001","P-001","Final","50% final","$825","","Due",D(9),"https://example.com/pay"],
      ["","C-002","","Retainer","Priority care, first month","$179","","Due",D(32),"https://example.com/pay"],
      ["","C-001","","Retainer","Growth care, first month","$99","","Due",D(39),"https://example.com/pay"],
      ["","C-003","P-003","Final","50% final","$750","","Due",D(24),"https://example.com/pay"]
    ],
    "Care Plans": [
      ["Client ID","Business name","Tier","Monthly price ($)","Status","Start date","Billing day","Edits used this month","Last site check","Cancel date","Subscription link"],
      ["C-001","Pinecrest Plumbing","Growth","$99","Active",D(9),"","0",""],
      ["C-002","Coastline Comfort Air","Priority","$179","Active",D(2),"","0",""],
      ["C-004","Redfern Chiropractic","Basic","$49","Active",M(1,6),"6","1",D(-5)],
      ["C-009","Harborview Pet Clinic","Basic","$49","Active",M(2,2),"2","0",D(-8)],
      ["C-007","Bright Wire Electric","Growth","$99","Canceled",M(3,1),"20","0",M(1,28),M(1,20)]
    ],
    Settings: [
      ["Settings: prices and dropdown lists"],[""],
      ["Package","Price ($)","","Project stages"],
      ["1-page funnel","$650","","Lead"],["1-page website","$650","","Discovery call"],["Multi-page website","$1,500","","Proposal sent"],
      ["Fully custom website","$2,500","","Signed + deposit"],["","","","Content in"],["Care plan","Monthly price ($)","","Build"],
      ["Basic","$49","","Review"],["Growth","$99","","Final paid"],["Priority","$179","","Launched"]
    ]
  };

  window.SAMPLE_TRAFFIC = {
    users: 1284, sessions: 1730, views: 4122,
    pages: [["/", 2210], ["/work/", 612], ["/pricing/", 488], ["/about/", 351], ["/contact/", 274], ["/blog/website-cost/", 187]],
    sources: [["Organic search", 742], ["Direct", 503], ["Google Business Profile", 231], ["Referral", 142], ["Social", 84], ["Email", 28]]
  };
})();
