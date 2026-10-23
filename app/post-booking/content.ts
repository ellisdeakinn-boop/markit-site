// Content for the post-booking playbook at /post-booking.
//
// Static markup, kept as one string for the same reason as /done4u: the
// document stays a faithful copy of what was signed off rather than being
// re-flowed through JSX. Source of truth for the wording lives in the vault at
// ellis-d/MyBusiness/ops/post-booking-nurture-sop.md. If the wording changes
// there, change it here too.

export const PBS_CONTENT = `
<header class="masthead">
  <div class="wrap">
    <img class="logo" src="/brand-v2/wordmark-black.png" alt="Markit">
    <p class="pbs-kicker">Standard operating procedure</p>
    <h1>What happens between the booking and the call</h1>
    <p class="lede">The three days that decide whether a booked call closes. Confirmation page, email sequence, text cadence, and the recovery flows for when someone does not show.</p>
    <div class="partmeta">
      <span>For fitness offers sold on a call</span>
      <span>Build time: 3 weeks</span>
      <span>Week one alone moves the number</span>
    </div>
  </div>
</header>

<div class="wrap">

<div class="part">
  <p class="part-label">Start here</p>
  <h2>You might be fixing the wrong thing</h2>
</div>

<section>
  <p class="sec-intro">Low close rate has four possible causes. Nurture is only one of them. Spend ten minutes here before you build anything, or you will spend two weeks building a confirmation page for a lead-quality problem.</p>

  <div class="table-scroll">
    <table>
      <thead><tr><th>Symptom</th><th>What it actually means</th><th>Fix</th></tr></thead>
      <tbody>
        <tr><td>They book, they don't show</td><td>Trust gap between booking and call</td><td>This document. Sections 1 to 4.</td></tr>
        <tr><td>They show, they're confused about what you do</td><td>Your ad or page promised something different to your call</td><td>Fix the front end first, then this document</td></tr>
        <tr><td>They show, they're interested, they "need to think about it"</td><td>Objections were never handled before the call, so you're handling them cold in 45 minutes</td><td>This document. Sections 1 and 2.</td></tr>
        <tr><td>They show, they can't afford it, they were never a fit</td><td>Lead quality or targeting</td><td>Fix qualification on the form</td></tr>
      </tbody>
    </table>
  </div>

  <div class="note">
    <span class="note-label">The 20-call audit</span>
    <p>Pull your last 20 booked calls and write down what happened to each one. Four columns: booked, showed, objection raised, outcome.</p>
    <ul>
      <li>Show rate under 70% means your problem is post-booking trust. This document fixes it.</li>
      <li>Show rate fine, close rate low, same objection appearing three or more times means objections are being raised for the first time on the call. This fixes that too.</li>
      <li>Show rate fine, close rate low, every objection is "no money" means you have a qualification problem. Fix the form.</li>
    </ul>
    <p>If you skip this step you are guessing. It takes twenty minutes and it tells you exactly which section to build first.</p>
  </div>

  <p class="subhead">The core idea</p>
  <p>Most fitness coaches treat the booking as the finish line. Someone picks a time, they get a Calendly confirmation that says "Thanks! See you Thursday," and then nothing happens for three days.</p>
  <p><strong>That gap is where deals die.</strong></p>
  <p>The second someone books a call about their body, a countdown starts in their head. They just told a stranger they are unhappy with how they look, they agreed to talk about money, and now they have three days alone with that decision. Nobody is talking to them except their own doubt.</p>
  <p>By the time they get on the call they have already decided one of three things: they are showing up ready to start, they are showing up to politely say no, or they are not showing up at all. Your call does not create that decision. Your call inherits it.</p>
  <p>Post-booking nurture is how you own those three days instead of leaving them empty.</p>

  <p class="subhead">The three mental states</p>
  <div class="table-scroll">
    <table>
      <thead><tr><th>Window</th><th>What is happening in their head</th><th>What you must do</th></tr></thead>
      <tbody>
        <tr><td><strong>0 to 2 hours</strong><br>Immediate regret</td><td>"Did I just do that?" "I can't afford this." "My partner will think this is stupid." "I've failed at this before."</td><td>Confirm the booking, make them feel normal, get them onto the confirmation page while intent is still high</td></tr>
        <tr><td><strong>2 to 48 hours</strong><br>Research mode</td><td>They Google you. They check your follower count. They search your name plus "scam" or "review." They ask a friend. They compare you to the $19 a month app.</td><td>Guide the research. Give them the answers before they go looking, framed by you</td></tr>
        <tr><td><strong>48 hours plus</strong><br>Decision time</td><td>The story is set. They show up ready, ready to say no, or they ghost</td><td>Reminders and logistics only. The persuasion work is already done or already lost</td></tr>
      </tbody>
    </table>
  </div>
  <p><strong>You cannot stop the research. You can decide what they find.</strong></p>

  <p class="subhead">The seven rules</p>
  <ol>
    <li><strong>Booking is the start line.</strong> The highest-intent window in the whole funnel is the sixty seconds after someone books. A "thanks, see you soon" page throws it away.</li>
    <li><strong>Guide their research, don't fight it.</strong> They are going to look you up. Give them a page that answers everything so they never need to.</li>
    <li><strong>Say the bad part out loud.</strong> If 2 out of 10 clients don't get the result, say so and explain why. Volunteering the downside kills skepticism faster than any before-and-after photo. Hiding it means they find it themselves and assume there's more.</li>
    <li><strong>Three layers of proof.</strong> All highlight-reel transformations reads as cherry-picked. Home run, plus average, plus the one who struggled and recovered, reads as honest.</li>
    <li><strong>Handle objections before the call.</strong> Every objection you answer in an email is an objection you are not spending 15 minutes of call time on. Your call should be about their plan, not about whether you're legit.</li>
    <li><strong>A human beats automation every time.</strong> Automated emails and texts are easy to ignore. A voice note from you with their name in it is not. Run both.</li>
    <li><strong>This is a living document.</strong> Every time a new objection comes up on a call, you write a new answer into the page or the sequence that week. Not next quarter. That week.</li>
  </ol>
</section>

<section>
  <div class="sec-head"><span class="sec-num">00</span><h3>Before you build: the intake</h3></div>
  <p class="sec-intro">Fill this in before you write a single email. Everything downstream pulls from it. If you can't answer these, that is the first job.</p>

  <p class="minihead">The offer</p>
  <ul>
    <li>What exactly do they get, in plain words</li>
    <li>Price, and how it can be paid</li>
    <li>Length of the program</li>
    <li>What the client has to do each week, time commitment, honestly</li>
    <li>Your guarantee or refund policy, word for word</li>
  </ul>

  <p class="minihead">The call</p>
  <ul>
    <li>Booking-to-call window: how far out are people booking?</li>
    <li>Length of the call</li>
    <li>Who runs it: you, or a setter then you</li>
    <li>Where it happens: Zoom, phone, in person</li>
  </ul>

  <p class="minihead">The proof</p>
  <ul>
    <li>Your best result, with a real first name and a real number</li>
    <li>Your typical result. Not the best one. The one most clients get</li>
    <li>One client who struggled, and what you did about it</li>
    <li>How many clients you've worked with, total</li>
    <li>How long you've been doing this</li>
    <li>Any third-party proof: Google reviews, gym reviews, press</li>
  </ul>

  <p class="minihead">The objections</p>
  <p>Write the top eight things people say to you before they say yes. Rank them by how often they come up. This list is the spine of the whole build. Steal from your own call notes. The usual suspects in fitness:</p>
  <div class="table-scroll">
    <table class="idx">
      <thead><tr><th>#</th><th>What they say</th></tr></thead>
      <tbody>
        <tr><td class="num">1</td><td>"It's too expensive" or "I can get a program for $50"</td></tr>
        <tr><td class="num">2</td><td>"I've tried this before and it didn't work"</td></tr>
        <tr><td class="num">3</td><td>"I don't have time"</td></tr>
        <tr><td class="num">4</td><td>"I need to talk to my partner"</td></tr>
        <tr><td class="num">5</td><td>"I'm not fit enough to start yet"</td></tr>
        <tr><td class="num">6</td><td>"What if I can't stick to it?"</td></tr>
        <tr><td class="num">7</td><td>"How is this different from an app, or my gym's PT?"</td></tr>
        <tr><td class="num">8</td><td>"I travel, I work shifts, my schedule is chaos"</td></tr>
      </tbody>
    </table>
  </div>

  <div class="note">
    <span class="note-label">Do this one today</span>
    <p>Ask the last five people who no-showed why. Actually ask them. Text them: "No stress at all, just doing some housekeeping. What made you decide not to jump on?" The answers are more useful than anything you'll guess.</p>
  </div>
</section>

<div class="part">
  <p class="part-label">Section one</p>
  <h2>The confirmation page</h2>
</div>

<section>
  <p class="sec-intro">This is the biggest single win in the whole system. It is the page they land on the instant they pick a time, and it is the page every email and text points back to for the next three days. Right now most fitness coaches have a Calendly default screen. That is a wasted page.</p>

  <p class="minihead">What the page is for</p>
  <ol>
    <li><strong>Confirm it worked.</strong> They picked a time, it saved, here are the details.</li>
    <li><strong>Kill the reasons to bail.</strong> Between now and the call, what could make them cancel? Answer it here.</li>
    <li><strong>Feed their research.</strong> They're going to look you up in the next two hours. Put everything on this page so they don't have to leave.</li>
    <li><strong>Set the call up.</strong> They should arrive knowing what happens, what to bring, and roughly what it costs.</li>
  </ol>

  <div class="note">
    <span class="note-label">The difference in one line</span>
    <p><strong>Old:</strong> "Thanks for booking! Check your email for a calendar invite."</p>
    <p><strong>Works:</strong> "Your call is booked. You probably have questions about how this works, what it costs, and whether it'll actually work for someone in your situation. I made this page so you can get those answered before we speak."</p>
  </div>

  <p class="subhead">The page layout</p>
  <p>Build it top to bottom in this order. Do not reorder. The main video has to be the first thing they see, above the fold, autoplay off.</p>
  <div class="diagram"><b>MAIN VIDEO</b>  (4 to 8 minutes)
   The 5-part script below
------------------------------------------
<b>YOUR CALL DETAILS</b>
   Date, time, their timezone, Zoom link
   [Add to Calendar] + "check your junk"
------------------------------------------
<b>BEFORE WE SPEAK</b>  (video grid)
   8 to 12 short videos
   Biggest objection first
------------------------------------------
<b>RESULTS</b>  (three layers)
   Best case / typical / who struggled
------------------------------------------
<b>PROOF YOU CAN CHECK YOURSELF</b>
   Reviews, years in business, client count
------------------------------------------
<b>HOW TO PREPARE</b>
   What to have ready, what we'll cover</div>
  <p>Mobile first. More than half of these people are booking from their phone at 10pm. If the video doesn't play on a phone in one tap, nothing else on this page matters.</p>

  <p class="subhead">The main video: five parts</p>
  <p>Four to eight minutes. Filmed on your phone is fine. Filmed badly is fine. Polished and corporate actually hurts you here. This is you, talking to one person, straight down the barrel.</p>

  <div class="panel">
    <div class="panel-head"><span class="tag">Part 1</span><h4>Confirm and thank</h4><span class="when">10 seconds</span></div>
    <div class="script"><p>"Hey, you just booked a call with me for Thursday. It's locked in, you'll get a calendar invite in a minute."</p></div>
    <p>Do not spend two minutes on this. Do not celebrate. Move.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Part 2</span><h4>Frame the page as their research tool</h4><span class="when">30 seconds</span></div>
    <div class="script"><p>"Now, before we talk, you've probably got questions. How much it costs. Whether it works if you've got a bad back, or three kids, or you work nights. Whether I'm actually any good or just another coach with a phone. Totally fair, I'd be asking the same. So I built this page to answer all of that before we speak, because I'd rather you turn up already knowing whether this is right for you than waste 45 minutes finding out."</p></div>
    <p>This gives them permission to be skeptical. Skepticism they feel guilty about turns into ghosting. Skepticism you invite turns into questions.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Part 3</span><h4>Real urgency</h4><span class="when">1 to 2 minutes</span></div>
    <p>Not fake scarcity. Not "only 2 spots left" if that's a lie. Real reasons the timing matters, specific to fitness:</p>
    <ul>
      <li><strong>The cost of another six months.</strong> If they've been trying to sort this out for two years, name that. "You told me on the form you've been meaning to do this since [timeframe]. That's [X] months. What's the next six going to look like if nothing changes?"</li>
      <li><strong>Compounding.</strong> Body composition, strength, and habits all compound. Starting in January means restarting from a worse position than the one they're in today.</li>
      <li><strong>Their own stated reason.</strong> If the form said "wedding in April" or "my doctor told me to," say that number out loud. "You've got 14 weeks. That's enough. Twelve isn't."</li>
      <li><strong>What they've already spent.</strong> Gym memberships they don't use, apps they downloaded, the last coach. Sunk cost is real and naming it honestly creates urgency without pressure.</li>
    </ul>
    <p><strong>The rule:</strong> every urgency claim has to be something they could check or something they told you themselves. Invented urgency reads as sales pressure and it kills trust in the exact window you're trying to build it.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Part 4</span><h4>Hit the worst objections head-on</h4><span class="when">2 to 3 minutes</span></div>
    <p>This is the part everyone skips and it is the part that works.</p>
    <div class="script">
      <p>"Let me get ahead of a few things.</p>
      <p>This isn't cheap. It's [price]. If you're looking for the cheapest option, that's an app for twenty bucks a month, and honestly if that works for you, do that.</p>
      <p>It also doesn't work for everyone. Out of every ten people I take on, about [honest number] hit the goal they came in with. The ones who don't, it's almost always because [honest reason].</p>
      <p>And you've probably tried something like this before and it didn't stick. Most of my clients have. Here's what was actually different about those attempts."</p>
    </div>
    <p>If there's something specific out there about you or your gym, a bad review, a thread, a former client who was loud about it, address it here. Say what happened. People will forgive almost anything except finding it themselves.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Part 5</span><h4>Point them at the rest</h4><span class="when">30 seconds</span></div>
    <div class="script"><p>"Below this video there's a set of short clips, two or three minutes each, answering the questions I get asked most. Watch whichever ones are actually your question. Below that there's results, including one that didn't go smoothly. And at the bottom, what to have ready for Thursday. See you then."</p></div>
  </div>

  <div class="note">
    <span class="note-label">Tone rules for the video</span>
    <ul>
      <li>Talk like you'd talk to a mate at the gym, not like a spokesperson.</li>
      <li>Own the negatives. Every one you volunteer buys you credibility on the positives.</li>
      <li>No script reading. Bullet points on your phone, then talk.</li>
      <li>Short. If you're at minute nine, you've lost them.</li>
    </ul>
  </div>

  <p class="subhead">Breakout videos: the Q&amp;A grid</p>
  <p>Below the main video, a grid of 8 to 12 short clips. One question each. Two to three minutes each. Titled with the exact question a person would type. They're on-demand, so nobody sits through answers to questions they don't have, and every one is a chunk of your call you get back.</p>

  <p class="minihead">The build formula, per video</p>
  <ol>
    <li><strong>Title it with the literal question.</strong> "Why does it cost this much?" not "Investment Overview."</li>
    <li><strong>Open by saying the question out loud.</strong> "I get asked this on basically every call, so..."</li>
    <li><strong>Answer with something checkable.</strong> A number, a screenshot, a real client, a policy in writing.</li>
    <li><strong>Point them onward.</strong> "If that's still on your mind, bring it up Thursday, we'll go through it properly."</li>
    <li><strong>Under three minutes.</strong> One question, one answer, stop.</li>
  </ol>

  <p class="minihead">The topic menu</p>
  <p>Pick 8 to 12. Order them by how often they come up on your calls, biggest first. Steal the titles as written.</p>
  <div class="table-scroll">
    <table class="idx">
      <thead><tr><th>#</th><th>Video title</th><th>What it's really handling</th></tr></thead>
      <tbody>
        <tr><td class="num">1</td><td>"Why does this cost what it costs?"</td><td>Price. Break down what they're actually paying for: your time, the check-ins, the plan changes, the accountability. Compare against what they've already spent on things that didn't work</td></tr>
        <tr><td class="num">2</td><td>"I've tried coaching before and it didn't work"</td><td>The biggest one in fitness. Most of your prospects are on attempt three or four. Name why those failed (generic plan, no accountability, nobody adjusted it) and what's structurally different here</td></tr>
        <tr><td class="num">3</td><td>"What if I don't have time?"</td><td>The honest weekly time commitment. Give the real number. Show the client who did it on three sessions a week, not six</td></tr>
        <tr><td class="num">4</td><td>"Does this work if I'm starting from nothing?"</td><td>Deconditioned, overweight, injured, never lifted. Show a client who started there</td></tr>
        <tr><td class="num">5</td><td>"What actually happens week to week?"</td><td>Onboarding, the plan, check-in day, how you adjust things. Remove the mystery</td></tr>
        <tr><td class="num">6</td><td>"How fast will I see results?"</td><td>Real timeline with real milestones. Week 2, week 6, week 12. Undersell it</td></tr>
        <tr><td class="num">7</td><td>"What if it doesn't work for me?"</td><td>Guarantee, refund policy, or what you do when someone stalls. Say it in plain words and put the policy on screen</td></tr>
        <tr><td class="num">8</td><td>"How is this different from a cheap app?"</td><td>The comparison they're already making. Make it for them, honestly, including who should just buy the app</td></tr>
        <tr><td class="num">9</td><td>"What if I travel or work shifts?"</td><td>Logistics. Very common and very easy to answer well</td></tr>
        <tr><td class="num">10</td><td>"Do I have to eat food I hate?"</td><td>Nutrition approach. In fitness this is a top-three fear and almost nobody addresses it upfront</td></tr>
        <tr><td class="num">11</td><td>"Who doesn't this work for?"</td><td>Counterintuitive and powerful. Say who you turn away. It makes everything else more believable</td></tr>
        <tr><td class="num">12</td><td>"What do people say about me online?"</td><td>If there's anything findable, address it. If there isn't, use this slot for client socials so they can go message a real client</td></tr>
      </tbody>
    </table>
  </div>

  <p class="minihead">Rules for the grid</p>
  <ul>
    <li>Thumbnails on every one. Just a still of you with the question text on it. Free in Canva.</li>
    <li>Biggest objection top-left. People scan left to right, top down.</li>
    <li>Mention the grid inside the main video so they know it exists.</li>
    <li>One question per video. Never bundle.</li>
    <li>New objection on a call three times in one week? New video that week.</li>
  </ul>

  <p class="subhead">Results: three layers</p>
  <p>This is where most fitness pages lose people, because a wall of shredded before-and-afters reads as "these are the ten people it worked for out of four hundred."</p>
  <div class="table-scroll">
    <table>
      <thead><tr><th>Layer</th><th>What goes in it</th><th>Why it's there</th></tr></thead>
      <tbody>
        <tr><td><strong>1. The best result</strong></td><td>Your home run. Use their first name, the actual numbers, and how long it took</td><td>Creates the aspiration</td></tr>
        <tr><td><strong>2. The typical result</strong></td><td>The one most clients actually get. Less dramatic. Label it as typical: "This is closer to what most people see"</td><td>The layer that makes the sale, because this is the one they believe</td></tr>
        <tr><td><strong>3. The one who struggled</strong></td><td>Someone who stalled, fell off, had a rough patch, and what you did about it. "She lost nothing for the first five weeks. We found out she was under-eating on training days, changed it, and she's down [X] since"</td><td>Says you don't disappear when things go wrong, which is the actual fear behind "what if it doesn't work"</td></tr>
      </tbody>
    </table>
  </div>
  <p class="minihead">Formats that work in fitness, ranked</p>
  <ol>
    <li>Short video of the client talking, filmed on their phone, unedited</li>
    <li>Screenshot of a real message they sent you, with the date visible</li>
    <li>Before-and-after with the timeframe and the honest circumstances stated</li>
    <li>A client's public Instagram you can point at</li>
  </ol>
  <p>Never use a transformation photo without a timeframe. It reads as dishonest even when it isn't.</p>

  <p class="subhead">Proof they can verify without you</p>
  <p>Put these on the page, because this is exactly what they're about to go searching for.</p>
  <ul>
    <li>Google reviews or gym reviews, embedded or screenshotted</li>
    <li>Years you've been coaching, and how many clients total</li>
    <li>Your name, your location and your face on the page</li>
    <li>Links to two or three current clients' public profiles who'd happily be messaged</li>
    <li>Qualifications, if you have them. Minor on their own, but their partner will ask</li>
  </ul>

  <p class="subhead">The prep section</p>
  <p>Bottom of the page. Short list.</p>
  <ul>
    <li>Call is [X] minutes</li>
    <li>Have your current training and eating routine roughly in your head</li>
    <li>Know your rough budget range, so we don't waste time</li>
    <li>Be somewhere you can talk properly. Not driving</li>
    <li>If your partner is part of the decision, get them on the call</li>
  </ul>
  <div class="note">
    <span class="note-label">Worth more than everything above it</span>
    <p>That last line. "I need to talk to my partner" is one of the most common stalls in fitness sales, and it is completely preventable by asking for them to be there.</p>
  </div>
</section>

<div class="part">
  <p class="part-label">Section two</p>
  <h2>The pre-call email sequence</h2>
</div>

<section>
  <p class="sec-intro">The page is the library. The emails are what drag them back into it.</p>

  <p class="minihead">How many emails</p>
  <p>Driven entirely by how far out people are booking. Count the hours between booking and call, then use this table.</p>
  <div class="table-scroll">
    <table>
      <thead><tr><th>Booking-to-call window</th><th>Emails</th><th>Cadence</th></tr></thead>
      <tbody>
        <tr><td>Same day, under 24 hours</td><td class="num">3</td><td>Immediate, mid-way, 1 hour before</td></tr>
        <tr><td>24 to 48 hours</td><td class="num">5 to 6</td><td>2 to 3 per day</td></tr>
        <tr><td>48 to 72 hours</td><td class="num">7 to 9</td><td>2 to 3 per day</td></tr>
        <tr><td>4 days or more</td><td class="num">10 to 12</td><td>2 to 3 per day, plus a rest day before the call</td></tr>
      </tbody>
    </table>
  </div>

  <div class="note">
    <span class="note-label">Yes, that's a lot of email</span>
    <p>It is not, in this window. These people just booked a call with you. Every email is expected, and expectation is the number one reason anyone opens an email, ahead of the sender name and way ahead of the subject line. You have a three-day window where you are the most expected sender in their inbox.</p>
    <p>Start at two per day. If open rates stay above 40% and nobody complains, go to three.</p>
  </div>

  <p class="subhead">The rules for every email</p>
  <ul>
    <li><strong>200 to 400 words.</strong> These get read on a phone between sets.</li>
    <li><strong>One CTA.</strong> Never two. Usually it points at the confirmation page or one specific video.</li>
    <li><strong>Subject lines 6 to 10 words, under 60 characters.</strong> Lowercase, no punctuation, often wins.</li>
    <li><strong>Write a custom preview line.</strong> Never leave it defaulting to the first sentence.</li>
    <li><strong>A P.S. on every email.</strong> It is the second-most-read part after the subject line.</li>
    <li><strong>Plain text look.</strong> No header image, no branded template, no logo footer. It should look like you typed it.</li>
    <li><strong>Fifth-grade reading level.</strong> Short sentences. Say it how you'd say it out loud.</li>
    <li><strong>Never invent a client, a result, or a story.</strong> Real ones only. If you don't have a story for a slot, use a different email type.</li>
  </ul>

  <p class="subhead">The nine-email sequence, 72-hour window</p>
  <p>This is the full build. Cut it down for shorter windows using the table above.</p>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 1</span><h4>Confirmation</h4><span class="when">Immediately</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>you're booked in for thursday</dd>
      <dt>Preview</dt><dd>everything you need before we talk</dd>
    </dl>
    <div class="script">
      <p>Hey [name],</p>
      <p>You're locked in for Thursday at 6pm. Here's the link: [link]</p>
      <p>Before then, do me a favour and spend ten minutes here: [confirmation page link]</p>
      <p>There's a short video from me explaining how this works, plus answers to the questions I get asked on basically every call. Cost, how long it takes, what happens if you've tried this before and it didn't stick.</p>
      <p>I'd rather you turn up already knowing whether this is a fit than spend our 45 minutes covering ground you could've covered in ten.</p>
      <p>See you Thursday.<br>[name]</p>
      <p><strong>P.S.</strong> Add it to your calendar now: [link]. Most people who miss calls just forgot, not because they changed their mind.</p>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 2</span><h4>Where you came from</h4><span class="when">3 hours after booking</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>quick recap of what you told me</dd>
      <dt>Preview</dt><dd>so we're both on the same page thursday</dd>
    </dl>
    <p>People genuinely forget. Hours after filling in a form they cannot remember which ad, which coach, or what they said. Reminding them rebuilds familiarity fast and it lifts show rate on its own. Include a screenshot of the ad or post they came from, and what they wrote on the form, quoted back.</p>
    <div class="script">
      <p>You said you're [their stated goal], you've been trying to sort it for [their stated timeframe], and the thing getting in the way is [what they wrote].</p>
      <p>That's exactly what we'll build the plan around on Thursday.</p>
      <p>If anything's changed since you filled that in, just reply and tell me.</p>
    </div>
    <p>Asking for a reply here is deliberate. A reply is the single strongest predictor that someone shows up.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 3</span><h4>The FAQ hit</h4><span class="when">Day 1, evening</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>the three things everyone asks me</dd>
      <dt>Preview</dt><dd>including the price one</dd>
    </dl>
    <p>Not soft FAQs. The ones that stop people showing up: price, time, whether it works for someone like them. Answer all three in two or three sentences each, then link the matching videos for anyone who wants the long version.</p>
    <p><strong>Do not dodge the price question.</strong> Coaches who hide the number get no-shows from people who assumed it was triple what it is, and from people who wanted to avoid an awkward conversation.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 4</span><h4>Engagement bait</h4><span class="when">Day 2, morning</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>one question before thursday</dd>
      <dt>Preview</dt><dd>takes ten seconds to answer</dd>
    </dl>
    <p>Short. Personal. Looks like you typed it on your phone. The goal is a reply.</p>
    <div class="script">
      <p>Hey [name],</p>
      <p>Quick one before our call.</p>
      <p>Usually there's one thing sitting in the back of someone's head that stops them actually pulling the trigger on getting in shape. Sometimes it stops them showing up to the call altogether.</p>
      <p>What's yours? Reply and tell me, and I'll send you whatever's most useful before Thursday.</p>
      <p>[name]</p>
      <p>Sent from my iPhone</p>
    </div>
    <p>Every reply is a gift. It tells you the exact objection to handle on the call, and it gets you into their primary inbox for every send after this.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 5</span><h4>Why people don't show up</h4><span class="when">Day 2, midday</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>why people bail on these calls</dd>
      <dt>Preview</dt><dd>and why you probably shouldn't</dd>
    </dl>
    <p>List the real reasons: they got embarrassed, they decided they'd start Monday instead, they assumed it was going to be a hard sell, they got busy, their mate said coaching is a waste of money. Then answer each in two lines.</p>
    <div class="script"><p>"If any of those are you, just reply and say so. I'd rather move it than have you sit there feeling weird about it."</p></div>
    <p>Giving them an easy out reduces no-shows. The people who were going to ghost reschedule instead, and rescheduled calls close.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 6</span><h4>The case study, told properly</h4><span class="when">Day 2, evening</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>how [name] lost [x] in [timeframe]</dd>
      <dt>Preview</dt><dd>she was training 6 days and getting nowhere</dd>
    </dl>
    <p>Break down the actual mechanics of what changed.</p>
    <ul>
      <li>Where they started, in detail, including the bit that sounds like your reader</li>
      <li>What was actually wrong. The diagnosis, not the platitude</li>
      <li>What you changed, specifically</li>
      <li>What happened, with the timeline</li>
      <li>What it means for the reader</li>
    </ul>
    <p><strong>The rule:</strong> someone should be able to read it and take away one useful thing even if they never work with you. That is what makes it read as teaching instead of bragging.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 7</span><h4>The objection you get most</h4><span class="when">Day 3, morning</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>if you've tried this before and it didn't stick</dd>
      <dt>Preview</dt><dd>here's what was actually going wrong</dd>
    </dl>
    <p>Take the number one thing from your intake list. In fitness this is usually price or "I've failed before." Say the objection out loud in the first line. Handle it with evidence, not enthusiasm. Then invite it onto the call: "If that's still on your mind Thursday, lead with it. It's the most useful thing we can talk about."</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 8</span><h4>Reminder</h4><span class="when">2 hours before</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>we're on in 2 hours</dd>
      <dt>Preview</dt><dd>here's the link and what to have ready</dd>
    </dl>
    <div class="script">
      <p>Call's at 6. Here's the link: [link]</p>
      <p>Have a rough idea of your current training and eating, and know your budget range so we don't waste time dancing around it.</p>
      <p>Be somewhere you can actually talk. See you soon.</p>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Email 9</span><h4>Final reminder</h4><span class="when">10 to 15 minutes before</span></div>
    <dl class="fields">
      <dt>Subject</dt><dd>starting in 10</dd>
      <dt>Preview</dt><dd>link's here</dd>
    </dl>
    <p>One line and the link. Nothing else.</p>
  </div>

  <p class="subhead">Coverage check</p>
  <p>Across the sequence, every one of these must appear at least once. If your version is missing one, add it.</p>
  <div class="table-scroll">
    <table>
      <thead><tr><th>Must cover</th><th>Which email</th></tr></thead>
      <tbody>
        <tr><td>Booking confirmed and logistics</td><td class="num">1</td></tr>
        <tr><td>Where they came from and what they said</td><td class="num">2</td></tr>
        <tr><td>Price, stated plainly</td><td class="num">3</td></tr>
        <tr><td>A request for a reply</td><td class="num">2 and 4</td></tr>
        <tr><td>The top objection, head-on</td><td class="num">7</td></tr>
        <tr><td>Real proof with a real name</td><td class="num">6</td></tr>
        <tr><td>What the process actually looks like</td><td class="num">3 or 6</td></tr>
        <tr><td>Permission to reschedule instead of ghost</td><td class="num">5</td></tr>
        <tr><td>Two-hour and ten-minute reminders</td><td class="num">8 and 9</td></tr>
      </tbody>
    </table>
  </div>

  <p class="subhead">Extra email types for longer windows</p>
  <p>If people book four or more days out, add from this list. Each is a full email in its own right.</p>
  <ul>
    <li><strong>Real urgency:</strong> the specific cost of another six months of the same</li>
    <li><strong>Third-party data:</strong> something credible from outside your business that supports the approach</li>
    <li><strong>Comparison:</strong> you versus the app versus the gym PT versus doing it alone, honestly</li>
    <li><strong>Expectations:</strong> what the first 30 days actually feel like, including the hard parts</li>
    <li><strong>Future pace:</strong> what week 12 looks like, in detail, in their life specifically</li>
    <li><strong>Personal story:</strong> why you got into this, told once and told well</li>
    <li><strong>Addressing fears:</strong> injury, judgement, being the least fit person in the room</li>
    <li><strong>Sell the call:</strong> exactly what happens in the 45 minutes and what they walk away with either way</li>
  </ul>
</section>

<div class="part">
  <p class="part-label">Section three</p>
  <h2>Text and the human layer</h2>
</div>

<section>
  <p class="sec-intro">Automation gets ignored. A person does not. This layer is what separates coaches with a 60% show rate from coaches with an 85% one, and it takes about four minutes per lead.</p>

  <div class="table-scroll">
    <table>
      <thead><tr><th>When</th><th>What</th></tr></thead>
      <tbody>
        <tr><td>Within 5 minutes of booking</td><td>Personal text from your actual phone</td></tr>
        <tr><td>24 hours before</td><td>Reminder plus one useful thing</td></tr>
        <tr><td>2 hours before</td><td>Short reminder</td></tr>
        <tr><td>10 minutes before</td><td>Link only</td></tr>
      </tbody>
    </table>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Text</span><h4>The five-minute text</h4><span class="when">Highest value message in the system</span></div>
    <div class="script"><p>Hey [name], [your name] here. Just saw you booked in for Thursday, looking forward to it. Sent you a page with a few videos on it that'll answer most of what you're probably wondering. Anything you want me to cover specifically on the call?</p></div>
    <p>Sent from your phone, not from a system. If they reply, you now have a text thread with a human being instead of a lead in a CRM. Almost nobody sends this.</p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Text</span><h4>The 24-hour text</h4><span class="when">Attach something useful</span></div>
    <div class="script"><p>Morning [name], call's tomorrow at 6. Sent you this earlier but in case you missed it, this one's the answer to the question I get most: [link to your top breakout video]. See you tomorrow.</p></div>
  </div>

  <div class="note">
    <span class="note-label">If you take one thing from this section</span>
    <p>Send a 30-second <strong>voice note</strong> instead of a text at the 24-hour mark. In fitness, where the whole thing is built on whether they trust you as a person, hearing your voice does more in 30 seconds than four emails.</p>
    <p>"Hey [name], it's [your name]. Just wanted to say hey properly before tomorrow. I had a look at what you put on the form about [their specific thing], and I've actually got a couple of ideas for that already. Anyway, see you at 6, no need to reply."</p>
    <p>"No need to reply" matters. It removes the obligation, so it doesn't feel like a demand.</p>
  </div>

  <p class="subhead">Selfie videos</p>
  <p>Same idea, higher effort, higher return. A 20-second video of you saying their name and their goal. You can film ten of these in fifteen minutes on a Monday. Especially good for anyone who booked more than three days out, or anyone whose form answers suggested they're on the fence.</p>

  <p class="subhead">Look them up</p>
  <p>Get their first and last name from the form. Find them on Instagram. Two reasons:</p>
  <ol>
    <li>You now know what you're working with before the call. Their training, their life, their kids, whether they've been posting gym content for three years or zero.</li>
    <li>A follow from a real account with real content is a trust signal. Some coaches send a DM as well as the text. That is not creepy if you keep it short and reference the booking.</li>
  </ol>

  <div class="note alert">
    <span class="note-label">What not to send</span>
    <p>Follow-up that only serves you gets ignored and slightly resented. All of these are dead on arrival:</p>
    <ul>
      <li>"Just following up"</li>
      <li>"Just checking in"</li>
      <li>"Are you still interested?"</li>
      <li>"Wanted to bump this"</li>
      <li>"Have you had a chance to look at this?"</li>
    </ul>
    <p>Every message should carry something for them. A video, an answer, an idea about their specific situation, or a genuine question. If your message has nothing in it for them, write a better one.</p>
  </div>

  <p class="subhead">If they go quiet before the call</p>
  <p>Someone books, then stops responding to everything. Do not let the call time arrive and hope. The day before, send this:</p>
  <div class="script"><p>Hey [name], no stress either way, but just want to make sure Thursday still works for you. Happy to move it if something's come up, I'd just rather move it than have you feel weird about not turning up. Let me know either way?</p></div>
  <p>A graceful exit converts more of them than pressure does. Half will say "no I'll be there," and now they've committed out loud, which makes them far more likely to show.</p>
</section>

<div class="part">
  <p class="part-label">Section four</p>
  <h2>No-shows and post-call</h2>
</div>

<section>
  <p class="sec-intro">The system does not stop when the call time passes.</p>

  <p class="minihead">No-show sequence: five touches over seven days</p>
  <p>The tone is the whole thing here. No guilt, no passive aggression, no "I held that slot for you."</p>
  <div class="table-scroll">
    <table>
      <thead><tr><th>When</th><th>What you send</th></tr></thead>
      <tbody>
        <tr><td><strong>Same day</strong><br>within an hour</td><td>"Missed you at 6. No stress, life happens. Want me to just move it? Here's my calendar: [link]"</td></tr>
        <tr><td><strong>Day 2</strong></td><td>Value, not chasing. Send the one thing you would have covered: "Since we didn't get to speak, this is what I'd have opened with: [genuinely useful, specific to their form answers]"</td></tr>
        <tr><td><strong>Day 3</strong></td><td>One-click rebook. Offer two specific times instead of a calendar link: "I've got Tuesday 7pm or Thursday 6pm free. Either work?"</td></tr>
        <tr><td><strong>Day 5</strong></td><td>Proof. A short client story that matches their situation</td></tr>
        <tr><td><strong>Day 7</strong></td><td>Soft close-out: "Last one from me. If the timing's just not right, that's completely fine, and if it changes in a few months I'm here. If you do want to sort this out now, reply 'yes' and I'll send times"</td></tr>
      </tbody>
    </table>
  </div>
  <p><strong>Text this sequence as well as email it.</strong> A same-day text on a no-show recovers more calls than anything else on this list.</p>

  <p class="subhead">Post-call, no close: six touches over 14 days</p>
  <p>For someone who showed up, was interested, and did not sign.</p>
  <div class="table-scroll">
    <table>
      <thead><tr><th>When</th><th>What you send</th></tr></thead>
      <tbody>
        <tr><td><strong>Same day</strong></td><td>Recap. What they said their goal was, what you'd actually do about it, what the investment is. Restating their own words back is the point</td></tr>
        <tr><td><strong>Day 2</strong></td><td>Reference one specific thing they said on the call, and answer it properly, in detail</td></tr>
        <tr><td><strong>Day 4</strong></td><td>A client who was in their exact situation. Same objection, same starting point</td></tr>
        <tr><td><strong>Day 7</strong></td><td>The cost of waiting, with real numbers. "Six months ago you were where you are now. Six months from now, same." Not aggressive, just arithmetic</td></tr>
        <tr><td><strong>Day 10</strong></td><td>Handle their actual objection with something new. New angle, new evidence, or a payment option you didn't offer on the call</td></tr>
        <tr><td><strong>Day 14</strong></td><td>A clean close: "I'm going to stop emailing after this one. If you want to start, here's the link. If not, no hard feelings, and genuinely good luck with it"</td></tr>
      </tbody>
    </table>
  </div>
  <p>Then move them onto your normal list, not into silence. In fitness, people come back. A no in March is often a yes in September, but only if you're still there.</p>
</section>

<div class="part">
  <p class="part-label">Section five</p>
  <h2>Retargeting</h2>
</div>

<section>
  <p class="sec-intro">Optional. High return if you're already running ads.</p>
  <p>Build one audience: people who hit the confirmation page in the last 7 days. Show them three or four short videos across the days before their call.</p>
  <ul>
    <li>A client testimonial from someone who matches the person booking</li>
    <li>The "who this doesn't work for" video</li>
    <li>A 30-second clip of you explaining the guarantee</li>
    <li>Behind the scenes of an actual coaching check-in</li>
  </ul>
  <p>Budget is tiny because the audience is tiny. It works because it changes the situation from "one coach I found once" to "this guy is everywhere," which is exactly the feeling you want in the 48 hours before they decide.</p>
</section>

<div class="part">
  <p class="part-label">Section six</p>
  <h2>What to measure</h2>
</div>

<section>
  <p class="sec-intro">Four numbers, weekly. A spreadsheet is fine.</p>
  <div class="table-scroll">
    <table>
      <thead><tr><th>Number</th><th>How to work it out</th><th>Benchmark</th></tr></thead>
      <tbody>
        <tr><td><strong>Show rate</strong></td><td>Calls attended divided by calls booked</td><td>Under 70% means the post-booking system is broken. 80% or better is the target</td></tr>
        <tr><td><strong>Close rate</strong></td><td>Sales divided by calls attended</td><td>Read it alongside show rate. Both move together when nurture is working</td></tr>
        <tr><td><strong>Page visit rate</strong></td><td>Confirmation page visits divided by bookings</td><td>Under 60% means email 1 and your first text aren't pushing hard enough</td></tr>
        <tr><td><strong>Objection log</strong></td><td>Tally every objection raised on every call</td><td>Any objection appearing 3 or more times in a week becomes a new video or email that week</td></tr>
      </tbody>
    </table>
  </div>
  <p>Those benchmarks come from the playbooks this document is built on: roughly 50 to 60% show rate is typical with no proper confirmation page, 80% or better is achievable with the full system. Treat them as direction. Your own baseline from the 20-call audit is the number that matters.</p>

  <div class="note">
    <span class="note-label">The one that matters most</span>
    <p>The objection log. It is the feedback loop that keeps the whole system alive. Every objection you hear on a call is a hole in your pre-call system. Write it down the second the call ends, while it's fresh.</p>
  </div>

  <p class="subhead">Review cadence</p>
  <ul>
    <li><strong>Weekly, 15 minutes.</strong> Show rate, objection log, which no-shows and why</li>
    <li><strong>Monthly, 1 hour.</strong> Which videos actually get watched, which emails get opened, rewrite the worst performer</li>
    <li><strong>Quarterly.</strong> Rebuild the confirmation page around the objections that are actually current</li>
  </ul>
</section>

<div class="part">
  <p class="part-label">Section seven</p>
  <h2>Build order</h2>
</div>

<section>
  <p class="sec-intro">Do not build all of this at once. It will take three weeks and never get finished. Build in this order, and each stage works on its own.</p>

  <div class="panel">
    <div class="panel-head"><span class="tag">Week 1</span><h4>The minimum that moves the number</h4></div>
    <ol>
      <li>Do the 20-call audit</li>
      <li>Film the main confirmation video on your phone. One take is fine</li>
      <li>Build the confirmation page. Video, call details, three testimonials, prep list. Carrd or a single page on your site</li>
      <li>Write emails 1, 8 and 9 (confirmation and the two reminders)</li>
      <li>Start sending the five-minute personal text on every booking</li>
    </ol>
    <p><strong>That alone typically moves show rate more than anything else in the document, and it takes a day.</strong></p>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Week 2</span><h4>Handle the objections</h4></div>
    <ol start="6">
      <li>Film your top 5 breakout videos. Batch them in one sitting, phone, 15 minutes</li>
      <li>Add the grid to the page</li>
      <li>Write emails 2 through 7</li>
      <li>Add the 24-hour voice note to your routine</li>
    </ol>
  </div>

  <div class="panel">
    <div class="panel-head"><span class="tag">Week 3</span><h4>Catch what falls through</h4></div>
    <ol start="10">
      <li>Build the no-show sequence</li>
      <li>Build the post-call sequence</li>
      <li>Start the objection log</li>
      <li>Set your weekly 15-minute review</li>
    </ol>
  </div>

  <p><strong>Ongoing:</strong> every new objection becomes an asset that week. This is a thing you maintain, week by week.</p>
</section>

<div class="part">
  <p class="part-label">Checklists</p>
  <h2>Before you call it done</h2>
</div>

<section>
  <p class="minihead">Confirmation page</p>
  <ul class="check">
    <li>Main video is above the fold and plays on a phone in one tap</li>
    <li>Main video follows the five parts: confirm, frame as research, real urgency, hit the objections, point onward</li>
    <li>Main video is under 8 minutes</li>
    <li>Call details visible without scrolling far, with timezone</li>
    <li>Add-to-calendar button works</li>
    <li>8 to 12 breakout videos, ordered biggest objection first</li>
    <li>Every breakout has a thumbnail and a title written as a literal question</li>
    <li>Price is addressed somewhere on the page, not hidden</li>
    <li>Three layers of results, labelled honestly</li>
    <li>At least one result includes a struggle or a slow start</li>
    <li>Every transformation shows the timeframe</li>
    <li>Verifiable proof present: reviews, years, client count, real location</li>
    <li>Prep list at the bottom, including "bring your partner if they're part of the decision"</li>
    <li>Whole page checked on a phone</li>
  </ul>

  <p class="minihead">Email sequence</p>
  <ul class="check">
    <li>Email count matches the booking-to-call window</li>
    <li>Email 1 goes out immediately and links the page</li>
    <li>Price is stated plainly in at least one email</li>
    <li>At least two emails ask for a reply</li>
    <li>At least one email handles the number one objection head-on</li>
    <li>At least one real case study with a real name</li>
    <li>Two-hour and ten-minute reminders in place</li>
    <li>Every email is 200 to 400 words</li>
    <li>Every email has one CTA, a custom preview line, and a P.S.</li>
    <li>Every email looks plain-text, not designed</li>
    <li>Nothing in the sequence is invented. Every client, number and story is real</li>
  </ul>

  <p class="minihead">Human layer</p>
  <ul class="check">
    <li>Personal text within 5 minutes of every booking</li>
    <li>24-hour voice note or video</li>
    <li>Instagram lookup before every call</li>
    <li>Graceful-exit message ready for anyone who goes quiet</li>
    <li>Zero "just following up" messages anywhere in the system</li>
  </ul>

  <p class="minihead">Recovery</p>
  <ul class="check">
    <li>Same-day no-show text and email</li>
    <li>Full five-touch no-show sequence live</li>
    <li>Post-call sequence live for anyone who doesn't sign</li>
    <li>Nobody falls off the list at the end. Everyone lands somewhere</li>
  </ul>
</section>

<div class="part">
  <p class="part-label">Watch out</p>
  <h2>The mistakes that cost the most</h2>
</div>

<section>
  <div class="note alert">
    <ol>
      <li><strong>Treating the booking as the win.</strong> It is the start of the hardest three days in the funnel.</li>
      <li><strong>Hiding the price.</strong> People assume worse than the truth, and then they don't show. If the price is on the page you lose the people who were never buying and keep the ones who were.</li>
      <li><strong>Only showing the best results.</strong> All highlight reel reads as fake. The average result and the struggle story are what actually sell.</li>
      <li><strong>Automation with no human in it.</strong> A voice note beats four emails.</li>
      <li><strong>Waiting until it's polished.</strong> Filmed on your phone this week beats professionally shot next quarter. Every week you wait is a week of calls going in cold.</li>
      <li><strong>Building it once and leaving it.</strong> If the objection log is empty, the system is already going stale.</li>
      <li><strong>Handling objections on the call that should have been handled before it.</strong> If you're spending 15 minutes of a 45-minute call explaining why you're not a scam, the page did not do its job.</li>
    </ol>
  </div>
</section>

<div class="closing">
  <p class="big">Someone books a call about their body. For the next three days they are alone with that decision, and they spend it looking for a reason to back out.</p>
  <p>Your job is to make sure that in those three days they hear from you, see proof, get the answers to the questions they were too polite to ask, and speak to a human being.</p>
  <p>Do that and the call stops being a pitch. It becomes a conversation with someone who already decided, and just wants to know when they start.</p>
  <p><strong>If you do nothing else this week:</strong> film one honest video, put it on a page with your three best results and a prep list, and text every single person personally within five minutes of them booking.</p>
</div>

</div>
`;
