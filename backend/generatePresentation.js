const PptxGenJS = require('pptxgenjs');
const path = require('path');

const pres = new PptxGenJS();
pres.layout = 'LAYOUT_16x9';

// Theme Colors (Hex values without '#')
const COLOR_NAVY = '0F172A';
const COLOR_BLUE = '2563EB';
const COLOR_SKY = 'EFF6FF';
const COLOR_WHITE = 'FFFFFF';
const COLOR_SLATE = '64748B';
const COLOR_BORDER = 'E2E8F0';
const COLOR_GREEN = '10B981';
const COLOR_YELLOW = 'F59E0B';
const COLOR_RED = 'EF4444';

// Common Slide Header Helper
function addSlideHeader(slide, titleText) {
  slide.addText(titleText, {
    x: 0.6,
    y: 0.5,
    w: 12.0,
    h: 0.6,
    fontSize: 24,
    bold: true,
    color: COLOR_NAVY,
    fontFace: 'Outfit'
  });
  
  // Thin blue underline for header
  slide.addShape(pres.ShapeType.rect, {
    x: 0.6,
    y: 1.1,
    w: 2.0,
    h: 0.04,
    fill: { color: COLOR_BLUE }
  });
}

// Common Slide Card Shape Helper
function addCard(slide, x, y, w, h, title, desc, iconText = '') {
  // Card Container
  slide.addShape(pres.ShapeType.roundRect, {
    x, y, w, h,
    fill: { color: COLOR_SKY },
    line: { color: COLOR_BORDER, width: 1 }
  });

  // Card Content
  let textY = y + 0.2;
  if (iconText) {
    slide.addText(iconText, {
      x: x + 0.2,
      y: y + 0.2,
      w: 0.8,
      h: 0.4,
      fontSize: 16,
      bold: true,
      color: COLOR_BLUE,
      fontFace: 'Outfit'
    });
    textY = y + 0.6;
  }

  slide.addText(title, {
    x: x + 0.2,
    y: textY,
    w: w - 0.4,
    h: 0.35,
    fontSize: 14,
    bold: true,
    color: COLOR_NAVY,
    fontFace: 'Outfit'
  });

  slide.addText(desc, {
    x: x + 0.2,
    y: textY + 0.35,
    w: w - 0.4,
    h: h - (textY - y) - 0.45,
    fontSize: 11,
    color: COLOR_SLATE,
    fontFace: 'Inter',
    valign: 'top'
  });
}


// ====================================================
// SLIDE 1: Title Slide (Dark navy fill)
// ====================================================
const s1 = pres.addSlide();
s1.background = { fill: COLOR_NAVY };

s1.addText('SkillSwap', {
  x: 1.0,
  y: 2.0,
  w: 11.3,
  h: 1.0,
  fontSize: 54,
  bold: true,
  color: COLOR_WHITE,
  fontFace: 'Outfit',
  align: 'center'
});

s1.addText('Learn. Teach. Grow Together.', {
  x: 1.0,
  y: 3.1,
  w: 11.3,
  h: 0.5,
  fontSize: 20,
  italic: true,
  color: '93C5FD', // Light blue
  fontFace: 'Outfit',
  align: 'center'
});

s1.addText('Final Year Mini Project Presentation', {
  x: 1.0,
  y: 4.2,
  w: 11.3,
  h: 0.4,
  fontSize: 14,
  color: COLOR_WHITE,
  fontFace: 'Inter',
  align: 'center'
});

s1.addText('Student: Bhanu Shankar | Guide: Project Guide Name\nAcademic Year: 2026 | College Name Placeholder', {
  x: 1.0,
  y: 5.2,
  w: 11.3,
  h: 0.8,
  fontSize: 12,
  color: '94A3B8', // Slate light
  fontFace: 'Inter',
  align: 'center'
});

s1.notes = "Good morning everyone. Welcome to the mini project presentation of SkillSwap. SkillSwap is a mutual peer-to-peer learning platform designed under the tagline: Learn, Teach, Grow Together. Our team has built this platform to address the growing commercialization of tutoring. I will walk you through the architecture, design, and workflows of our completed MERN stack application.";


// ====================================================
// SLIDE 2: Table of Contents
// ====================================================
const s2 = pres.addSlide();
s2.background = { fill: COLOR_WHITE };
addSlideHeader(s2, 'Table of Contents');

const tocItems = [
  '1. Project Introduction',
  '2. Problem Statement',
  '3. Proposed Solution',
  '4. System Objectives',
  '5. Scope of Project',
  '6. Application Features',
  '7. User Roles Details',
  '8. Technology Stack',
  '9. System Architecture',
  '10. Schema & ER Design',
  '11. Platform Workflows',
  '12. User Interface Mockups',
  '13. Security Protocols',
  '14. Project Advantages',
  '15. Platform Limitations',
  '16. Future Roadmap',
  '17. Project Conclusion'
];

tocItems.slice(0, 6).forEach((item, idx) => {
  s2.addText(item, { x: 1.0, y: 1.8 + idx * 0.7, w: 3.5, h: 0.4, fontSize: 13, bold: true, color: COLOR_NAVY, fontFace: 'Outfit' });
});
tocItems.slice(6, 12).forEach((item, idx) => {
  s2.addText(item, { x: 5.0, y: 1.8 + idx * 0.7, w: 3.5, h: 0.4, fontSize: 13, bold: true, color: COLOR_NAVY, fontFace: 'Outfit' });
});
tocItems.slice(12).forEach((item, idx) => {
  s2.addText(item, { x: 9.0, y: 1.8 + idx * 0.7, w: 3.5, h: 0.4, fontSize: 13, bold: true, color: COLOR_NAVY, fontFace: 'Outfit' });
});

s2.notes = "This Table of Contents outlines our project journey. We start by discussing the introduction and problems, followed by system architecture, database design, workflows, mockups, and finally advantages, limitations, and future roadmap.";


// ====================================================
// SLIDE 3: Introduction
// ====================================================
const s3 = pres.addSlide();
s3.background = { fill: COLOR_WHITE };
addSlideHeader(s3, 'Introduction');

addCard(s3, 0.6, 1.8, 3.8, 4.0, 'What is SkillSwap?', 'A decentralized, mutual exchange platform built to let users trade knowledge. Instead of paying monetary fees, users swap their talents using time-credits: teach a skill to earn credits, and spend them to learn from others.', '📖');
addCard(s3, 4.7, 1.8, 3.8, 4.0, 'Project Purpose', 'Democratize 1-on-1 tutoring. High-quality personal tutoring has become expensive. SkillSwap levels the playing field by letting anyone become both a student and a teacher using a credit-based network.', '🎯');
addCard(s3, 8.8, 1.8, 3.8, 4.0, 'Why Time Swapping?', 'Time-credits act as a frictionless community currency. It values all skills equally—an hour of coding exchange for an hour of guitar lessons, fostering community collaboration.', '⏳');

s3.notes = "To introduce the project, SkillSwap is a decentralized web application where knowledge serves as the core currency. Traditional e-learning platforms are passive, video-based libraries. SkillSwap focuses on active, live 1-on-1 scheduled sessions. It implements time swapping, where teaching hours directly translate to learning hours, removing financial hurdles.";


// ====================================================
// SLIDE 4: Problem Statement
// ====================================================
const s4 = pres.addSlide();
s4.background = { fill: COLOR_WHITE };
addSlideHeader(s4, 'Problem Statement');

addCard(s4, 0.6, 1.8, 5.7, 4.0, 'Challenges Faced by Learners', '• Commercial Tutoring Fees: High hourly pricing limits continuous learning.\n• Passive Learning: Standard recorded video courses lack interactive feedback.\n• Verification Barriers: Finding tutors with validated skill sets is difficult.', '👥');
addCard(s4, 6.9, 1.8, 5.7, 4.0, 'Challenges Faced by Skilled People', '• Platform Overhead: High commissions taken by standard freelancing systems.\n• Marketing Overhead: Hard for individual experts to build and reach student pools.\n• Trust Networks: Hard to exchange services directly without secure escrow channels.', '💼');

s4.notes = "Our problem statement isolates two main user groups. Learners struggle with expensive tutoring bills and passive, non-interactive platforms. Experts face marketing barriers and platform fees that eat into their earnings. SkillSwap bridges this gap through a direct mutual exchange platform.";


// ====================================================
// SLIDE 5: Proposed Solution
// ====================================================
const s5 = pres.addSlide();
s5.background = { fill: COLOR_WHITE };
addSlideHeader(s5, 'Proposed Solution');

addCard(s5, 0.6, 1.8, 3.8, 4.0, 'Mutual Time-Credit Exchange', 'Wipe out cash fees. Students pay teachers using time-credits earned by conducting lessons, making learning entirely accessible based on skills.', '🔄');
addCard(s5, 4.7, 1.8, 3.8, 4.0, 'Interactive Scheduled Sessions', 'Integrated scheduling calendar with automated Jitsi Meet video URLs. Interactive whiteboards and screen-sharing bring learning alive.', '💻');
addCard(s5, 8.8, 1.8, 3.8, 4.0, 'Trust & Safety Ecosystem', 'Admin approval pipelines for skill listings, rating reviews for accountability, and report systems to moderate content.', '🛡️');

s5.notes = "SkillSwap addresses these problems by providing: first, time-based credit swaps; second, integrated scheduling with automated video meeting links; and third, safety features like admin skill approvals and reviews.";


// ====================================================
// SLIDE 6: Objectives
// ====================================================
const s6 = pres.addSlide();
s6.background = { fill: COLOR_WHITE };
addSlideHeader(s6, 'Project Objectives');

addCard(s6, 0.6, 1.8, 2.7, 4.0, 'Accessibility', 'To build a zero-cost learning platform where skills act as currency.', '🌐');
addCard(s6, 3.6, 1.8, 2.7, 4.0, 'Real-time UX', 'Incorporate Socket.io for messaging, notifications, and typing indicators.', '⚡');
addCard(s6, 6.6, 1.8, 2.7, 4.0, 'Platform Trust', 'Aggregate star reviews for both student and teacher roles.', '⭐️');
addCard(s6, 9.6, 1.8, 2.7, 4.0, 'Administration', 'Create dashboards for moderating listings, users, and reports.', '🛠️');

s6.notes = "Our project objectives are focused on four pillars: accessibility via credit swaps, real-time collaboration with Socket.io, trust via rating systems, and moderation tools for platform admins.";


// ====================================================
// SLIDE 7: Scope of the Project
// ====================================================
const s7 = pres.addSlide();
s7.background = { fill: COLOR_WHITE };
addSlideHeader(s7, 'Scope of the Project');

addCard(s7, 0.6, 1.8, 5.7, 4.0, 'Inside the Scope', '• Interactive Scheduling: Custom slot reservation calendars.\n• Socket Inbox: Real-time messaging with attachments.\n• Cloud Storage: Secure uploads for certificates & avatars.\n• Moderation: Admin tools for suspensions and listings audits.', '🚀');
addCard(s7, 6.9, 1.8, 5.7, 4.0, 'Platform Boundaries', '• Real-time only: Not a database of recorded courses or videos.\n• Session Duration: Set to 60-minute segments by default.\n• Point Exchange: Credits cannot be redeemed for fiat cash, maintaining exchange-only focus.', '🚧');

s7.notes = "It is important to define the scope. SkillSwap focuses on real-time interactive peer exchanges rather than host-heavy video streaming storage. Point systems are closed-loop, meaning credits cannot be converted to cash, keeping the focus entirely on mutual skill exchange.";


// ====================================================
// SLIDE 8: Core Features
// ====================================================
const s8 = pres.addSlide();
s8.background = { fill: COLOR_WHITE };
addSlideHeader(s8, 'Core Features');

const featuresList = [
  { t: 'User Authentication', d: 'Secure JWT verification, email OTP validation, remember-me features, and password resets.' },
  { t: 'Skill Listings', d: 'Categorized portfolios containing descriptions, images, experience levels, and certificates.' },
  { t: 'Booking Schedulers', d: 'Interactive calendar booking with reschedule proposals, cancellations, and status badges.' },
  { t: 'Real-time Chat', d: 'Socket.io powered inbox, typing indicator, read receipts, and image sharing.' },
  { t: 'Admin Dashboards', d: 'Manage listings approvals, suspend accounts, and review reported content.' },
  { t: 'Review System', d: 'Double-sided ratings (Student rates Teacher, Teacher rates Student) with automated aggregation.' }
];

featuresList.forEach((feat, idx) => {
  const x = 0.6 + (idx % 3) * 4.1;
  const y = 1.8 + Math.floor(idx / 3) * 2.1;
  addCard(s8, x, y, 3.8, 1.9, feat.t, feat.d);
});

s8.notes = "SkillSwap has 6 core features: authentication, skill listings, bookings, real-time chat, admin dashboard, and double-sided reviews.";


// ====================================================
// SLIDE 9: User Roles
// ====================================================
const s9 = pres.addSlide();
s9.background = { fill: COLOR_WHITE };
addSlideHeader(s9, 'User Roles & Permissions');

addCard(s9, 0.6, 1.8, 3.8, 4.0, '1. Student', '• Search skills and categories\n• Book scheduled lessons\n• Direct chat with teachers\n• Rate teachers and report abuse\n• Access history logs', '🎓');
addCard(s9, 4.7, 1.8, 3.8, 4.0, '2. Teacher', '• Add, edit, and delete skills\n• Accept or reject bookings\n• Set availability calendar\n• Rate student sessions\n• Manage student chats', '👩‍🏫');
addCard(s9, 8.8, 1.8, 3.8, 4.0, '3. Admin', '• Systemwide stats and analytics\n• Toggle user suspensions\n• Approve or reject skill listings\n• Resolve abuse reports\n• Manage categories', '🛠️');

s9.notes = "We support three roles. A student searches and books, a teacher manages listings and sets availability, and the admin moderates the platform. A student can unlock the teacher role once their first skill listing is approved by the admin.";


// ====================================================
// SLIDE 10: Technology Stack
// ====================================================
const s10 = pres.addSlide();
s10.background = { fill: COLOR_WHITE };
addSlideHeader(s10, 'Technology Stack');

addCard(s10, 0.6, 1.8, 3.8, 4.0, 'Frontend View layer', '• React 19 & Vite\n• Redux Toolkit State\n• Tailwind CSS Styling\n• Framer Motion Animations\n• React Hook Form & Hot Toast', '💻');
addCard(s10, 4.7, 1.8, 3.8, 4.0, 'Backend API Service', '• Node.js & Express.js\n• JWT HTTP Cookie Auth\n• Multer Multipart handling\n• Express Validator guards\n• Helmet & CORS security headers', '⚙️');
addCard(s10, 8.8, 1.8, 3.8, 4.0, 'Database & Services', '• MongoDB Atlas Cluster\n• Mongoose Schema ORM\n• Socket.io WebSockets\n• Cloudinary Cloud Uploads\n• Jitsi Meet Integration', '🗄️');

s10.notes = "We utilize the MERN stack. React 19 and Vite power our frontend. Express handles core routing, MongoDB Atlas stores our relational JSON documents, and Socket.io manages real-time socket streams.";


// ====================================================
// SLIDE 11: System Architecture
// ====================================================
const s11 = pres.addSlide();
s11.background = { fill: COLOR_WHITE };
addSlideHeader(s11, 'System Architecture');

// Drawing System Architecture Editable Boxes
s11.addShape(pres.ShapeType.roundRect, { x: 0.6, y: 3.0, w: 2.2, h: 1.2, fill: { color: COLOR_NAVY } });
s11.addText('React Client\n(Vite)', { x: 0.6, y: 3.2, w: 2.2, h: 0.8, fontSize: 13, bold: true, color: COLOR_WHITE, align: 'center', fontFace: 'Outfit' });

s11.addShape(pres.ShapeType.rightArrow, { x: 3.0, y: 3.4, w: 0.8, h: 0.4, fill: { color: COLOR_BLUE } });

s11.addShape(pres.ShapeType.roundRect, { x: 4.0, y: 2.4, w: 3.0, h: 2.4, fill: { color: COLOR_BLUE } });
s11.addText('Express Server\n(Node.js API)', { x: 4.0, y: 3.3, w: 3.0, h: 0.6, fontSize: 13, bold: true, color: COLOR_WHITE, align: 'center', fontFace: 'Outfit' });

// Connecting arrows
s11.addShape(pres.ShapeType.rightArrow, { x: 7.2, y: 2.6, w: 0.8, h: 0.25, fill: { color: COLOR_SLATE } });
s11.addShape(pres.ShapeType.rightArrow, { x: 7.2, y: 3.5, w: 0.8, h: 0.25, fill: { color: COLOR_SLATE } });
s11.addShape(pres.ShapeType.rightArrow, { x: 7.2, y: 4.4, w: 0.8, h: 0.25, fill: { color: COLOR_SLATE } });

// Database & Services boxes
s11.addShape(pres.ShapeType.rect, { x: 8.2, y: 2.3, w: 3.2, h: 0.8, fill: { color: COLOR_SKY }, line: { color: COLOR_BORDER } });
s11.addText('MongoDB Atlas (Mongoose)', { x: 8.2, y: 2.55, w: 3.2, h: 0.3, fontSize: 11, bold: true, color: COLOR_NAVY, align: 'center', fontFace: 'Inter' });

s11.addShape(pres.ShapeType.rect, { x: 8.2, y: 3.2, w: 3.2, h: 0.8, fill: { color: COLOR_SKY }, line: { color: COLOR_BORDER } });
s11.addText('Socket.io (Real-time)', { x: 8.2, y: 3.45, w: 3.2, h: 0.3, fontSize: 11, bold: true, color: COLOR_NAVY, align: 'center', fontFace: 'Inter' });

s11.addShape(pres.ShapeType.rect, { x: 8.2, y: 4.1, w: 3.2, h: 0.8, fill: { color: COLOR_SKY }, line: { color: COLOR_BORDER } });
s11.addText('Cloudinary / Jitsi (APIs)', { x: 8.2, y: 4.35, w: 3.2, h: 0.3, fontSize: 11, bold: true, color: COLOR_NAVY, align: 'center', fontFace: 'Inter' });

s11.notes = "This is our System Architecture. The user interacts with the React frontend, which makes HTTP REST requests to our Express server. The Express server validates input, handles authentication, and connects to MongoDB, Socket.io, and Cloudinary.";


// ====================================================
// SLIDE 12: Database Design (Schema / ER)
// ====================================================
const s12 = pres.addSlide();
s12.background = { fill: COLOR_WHITE };
addSlideHeader(s12, 'Database Schema Design');

// Drawing Schema grid tables
const schemaList = [
  { name: 'Users Table', fields: ['_id (ObjectId)', 'name (String)', 'username (String)', 'email (String)', 'role (Enum)', 'status (Enum)'] },
  { name: 'Skills Table', fields: ['_id (ObjectId)', 'title (String)', 'category (Ref)', 'experience (Enum)', 'creator (Ref)', 'status (Enum)'] },
  { name: 'Bookings Table', fields: ['_id (ObjectId)', 'skill (Ref)', 'student (Ref)', 'teacher (Ref)', 'date (Date)', 'status (Enum)'] },
  { name: 'Messages Table', fields: ['_id (ObjectId)', 'sender (Ref)', 'receiver (Ref)', 'content (String)', 'imageUrl (String)', 'isRead (Bool)'] }
];

schemaList.forEach((schema, idx) => {
  const x = 0.6 + (idx % 2) * 5.9;
  const y = 1.8 + Math.floor(idx / 2) * 2.1;

  // Header shape for table
  s12.addShape(pres.ShapeType.rect, { x, y, w: 5.3, h: 0.4, fill: { color: COLOR_NAVY } });
  s12.addText(schema.name, { x, y, w: 5.3, h: 0.4, fontSize: 12, bold: true, color: COLOR_WHITE, align: 'center', fontFace: 'Outfit' });

  // Fields container
  s12.addShape(pres.ShapeType.rect, { x, y: y + 0.4, w: 5.3, h: 1.3, fill: { color: COLOR_SKY }, line: { color: COLOR_BORDER } });
  s12.addText(schema.fields.join(' \n '), { x: x + 0.2, y: y + 0.5, w: 4.9, h: 1.1, fontSize: 10, color: COLOR_SLATE, fontFace: 'Inter' });
});

s12.notes = "Our MongoDB database uses a schema design with collections for Users, Skills, Bookings, and Messages. Mongoose ObjectIds serve as foreign keys to maintain database consistency.";


// ====================================================
// SLIDE 13: Application Workflow
// ====================================================
const s13 = pres.addSlide();
s13.background = { fill: COLOR_WHITE };
addSlideHeader(s13, 'Application Workflow');

const workflowSteps = [
  'Signup',
  'Verify OTP',
  'Profile Setup',
  'List Skill',
  'Search Topics',
  'Book Slot',
  'Direct Chat',
  'Jitsi Video Call',
  'Review Session'
];

workflowSteps.forEach((step, idx) => {
  const col = idx % 3;
  const row = Math.floor(idx / 3);
  const x = 0.6 + col * 4.1;
  const y = 1.8 + row * 1.5;

  s13.addShape(pres.ShapeType.roundRect, { x, y, w: 3.5, h: 0.8, fill: { color: COLOR_SKY }, line: { color: COLOR_BORDER } });
  s13.addText(`${idx + 1}. ${step}`, { x, y, w: 3.5, h: 0.8, fontSize: 12, bold: true, color: COLOR_NAVY, align: 'center', fontFace: 'Outfit' });

  // Connecting arrows between steps
  if (col < 2 && idx < workflowSteps.length - 1) {
    s13.addShape(pres.ShapeType.rightArrow, { x: x + 3.6, y: y + 0.25, w: 0.4, h: 0.3, fill: { color: COLOR_BLUE } });
  }
});

s13.notes = "This flowchart shows the workflow. First, the user signs up and verifies their email. Next, they configure their profile and list skills. They can then search for topics, request a booking, chat in real-time, join the Jitsi meeting, and submit a review.";


// ====================================================
// SLIDE 14: UI Screen Layouts (Wireframes mockup)
// ====================================================
const s14 = pres.addSlide();
s14.background = { fill: COLOR_WHITE };
addSlideHeader(s14, 'UI Screen Layout Mockup');

// Drawing a mock glassmorphic web browser container
s14.addShape(pres.ShapeType.roundRect, { x: 0.6, y: 1.8, w: 11.3, h: 4.2, fill: { color: 'F8FAFC' }, line: { color: COLOR_BORDER, width: 2 } });

// Header bar
s14.addShape(pres.ShapeType.rect, { x: 0.6, y: 1.8, w: 11.3, h: 0.6, fill: { color: COLOR_NAVY } });
s14.addText('SkillSwap Web Dashboard', { x: 1.0, y: 1.95, w: 4.0, h: 0.3, fontSize: 13, bold: true, color: COLOR_WHITE, fontFace: 'Outfit' });
s14.addText('Search bar... | Inbox ✉ | Alerts 🔔 | Profile 👤', { x: 7.0, y: 1.95, w: 4.5, h: 0.3, fontSize: 11, color: '93C5FD', align: 'right', fontFace: 'Inter' });

// Sidebar block
s14.addShape(pres.ShapeType.rect, { x: 0.6, y: 2.4, w: 2.2, h: 3.6, fill: { color: COLOR_SKY }, line: { color: COLOR_BORDER } });
s14.addText('• Dashboard\n• My Bookings\n• Messages\n• Settings\n• Admin Control', { x: 0.8, y: 2.7, w: 1.8, h: 2.0, fontSize: 11, bold: true, color: COLOR_NAVY, fontFace: 'Outfit' });

// Workspace Content grid cards
s14.addShape(pres.ShapeType.roundRect, { x: 3.2, y: 2.7, w: 3.8, h: 1.4, fill: { color: COLOR_WHITE }, line: { color: COLOR_BORDER } });
s14.addText('Upcoming Sessions Card\nLearn React Hooks\nTomorrow at 10:00', { x: 3.4, y: 2.85, w: 3.4, h: 1.1, fontSize: 11, color: COLOR_SLATE, fontFace: 'Inter' });

s14.addShape(pres.ShapeType.roundRect, { x: 7.4, y: 2.7, w: 3.8, h: 1.4, fill: { color: COLOR_WHITE }, line: { color: COLOR_BORDER } });
s14.addText('Platform Statistics\nSessions Completed: 12\nTotal Reviews: 4', { x: 7.6, y: 2.85, w: 3.4, h: 1.1, fontSize: 11, color: COLOR_SLATE, fontFace: 'Inter' });

s14.addShape(pres.ShapeType.roundRect, { x: 3.2, y: 4.4, w: 8.0, h: 1.3, fill: { color: COLOR_WHITE }, line: { color: COLOR_BORDER } });
s14.addText('Direct Messaging Inbox Snippet\nActive conversation partner: Test Teacher (Online)\nTyping indicator active...', { x: 3.4, y: 4.55, w: 7.6, h: 1.0, fontSize: 11, color: COLOR_SLATE, fontFace: 'Inter' });

s14.notes = "This wireframe slide shows the UI layout of the SkillSwap web app. The layout has a top navbar, a side navigation menu, and card grids on the main workspace page.";


// ====================================================
// SLIDE 15: Security Implementations
// ====================================================
const s15 = pres.addSlide();
s15.background = { fill: COLOR_WHITE };
addSlideHeader(s15, 'Security Implementations');

addCard(s15, 0.6, 1.8, 3.8, 1.9, 'JWT Cookie Auth', 'We use HTTP-only, secure cookies to store JWT tokens, which helps protect against XSS token thefts.');
addCard(s15, 4.7, 1.8, 3.8, 1.9, 'Bcrypt Salt Hashing', 'Pass credentials are hash-encrypted using Bcrypt salts before being stored in MongoDB database documents.');
addCard(s15, 8.8, 1.8, 3.8, 1.9, 'Input Validations', 'Express Validator validates request inputs to help defend against Mongo injections and cross-site scripting.');
addCard(s15, 0.6, 4.0, 3.8, 1.9, 'Rate Limiting', 'Express rate limiters restrict request frequency on auth endpoints to prevent brute force attacks.');
addCard(s15, 4.7, 4.0, 3.8, 1.9, 'Route Guards', 'Role-based authorization checks restrict admin-level routes to verified accounts.');
addCard(s15, 8.8, 4.0, 3.8, 1.9, 'Helmet Configs', 'Helmet middleware adjusts secure headers on outgoing API payloads.');

s15.notes = "Security is a priority. We secure endpoints using JWTs, Bcrypt password hashing, Express Validator queries, and Helmet security headers.";


// ====================================================
// SLIDE 16: Platform Advantages
// ====================================================
const s16 = pres.addSlide();
s16.background = { fill: COLOR_WHITE };
addSlideHeader(s16, 'Platform Advantages');

addCard(s16, 0.6, 1.8, 5.7, 4.0, 'Social & Learning Benefits', '• Zero Financial Barriers: Learning is accessible to everyone based on skill swaps.\n• Collaborative Spirit: Builds active community networks.\n• Double-Sided Reviews: Rating systems encourage accountability for both students and teachers.', '🌟');
addCard(s16, 6.9, 1.8, 5.7, 4.0, 'Technical Advantages', '• Real-Time Sockets: Fast communications and immediate status syncs.\n• Widescreen Layout: Responsive screens suited for mobile or desktop viewport.\n• Scalable DB: MongoDB Atlas cluster scales flexibly with new collections.', '⚙️');

s16.notes = "The advantages of SkillSwap include financial accessibility, double-sided ratings, real-time message notifications, and a scalable database architecture.";


// ====================================================
// SLIDE 17: Platform Limitations
// ====================================================
const s17 = pres.addSlide();
s17.background = { fill: COLOR_WHITE };
addSlideHeader(s17, 'Platform Limitations');

addCard(s17, 0.6, 1.8, 5.7, 4.0, 'Operational Challenges', '• Cold-Start Problem: Needs a base of active teachers listing skills at launch.\n• Availability Matches: Hard to match schedule zones for users in different locations.\n• Skill Verification: Hard to verify teaching quality prior to the first session.', '⚠️');
addCard(s17, 6.9, 1.8, 5.7, 4.0, 'Technical Constraints', '• Internet Dependency: Jitsi video calls require stable network connections.\n• File size limits: Cloud storage allocations limit certificate upload sizes.', '🔧');

s17.notes = "We must acknowledge project limitations. These include cold-start dynamics, timezone scheduling conflicts, and dependencies on network speeds for Jitsi video calls.";


// ====================================================
// SLIDE 18: Future Roadmap
// ====================================================
const s18 = pres.addSlide();
s18.background = { fill: COLOR_WHITE };
addSlideHeader(s18, 'Future Roadmap');

addCard(s18, 0.6, 1.8, 3.8, 1.9, 'AI Recommendations', 'Use AI models to match students with teachers based on interest profile tags.');
addCard(s18, 4.7, 1.8, 3.8, 1.9, 'Gamification Badges', 'Introduce badges and weekly leaderboards to encourage users to teach more hours.');
addCard(s18, 8.8, 1.8, 3.8, 1.9, 'Skill Assessments', 'Add tests and quizzes so teachers can verify their expertise on their profile.');
addCard(s18, 0.6, 4.0, 3.8, 1.9, 'Mobile Application', 'Develop React Native apps for iOS and Android support.');
addCard(s18, 4.7, 4.0, 3.8, 1.9, 'Payment Gateways', 'Let users buy additional credits if they don\'t want to teach skills.');
addCard(s18, 8.8, 4.0, 3.8, 1.9, 'Verified Certificates', 'Partner with institutions to issue certificates upon course completion.');

s18.notes = "Our future roadmap includes AI recommendations, gamification badges, skill assessments, mobile apps, payment gateways, and verified certificates.";


// ====================================================
// SLIDE 19: Conclusion
// ====================================================
const s19 = pres.addSlide();
s19.background = { fill: COLOR_WHITE };
addSlideHeader(s19, 'Conclusion');

addCard(s19, 0.6, 1.8, 11.3, 4.0, 'Project Summary', '• Delivered SkillSwap: Built a functional MERN platform with credit-based swaps.\n• Validated Workflows: Automated integration tests passed with 100% success.\n• Clean Architecture: Implemented modular MVC folder layouts and SOLID code patterns.\n• Real-Time Tools: Completed socket chat hubs, rescheduling calendars, and Jitsi video integration.', '🏆');

s19.notes = "In conclusion, SkillSwap successfully implements a credit-based tutoring swap model. We have verified all features using automated integration tests and pushed the codebase to GitHub.";


// ====================================================
// SLIDE 20: Thank You Slide (Dark navy fill)
// ====================================================
const s20 = pres.addSlide();
s20.background = { fill: COLOR_NAVY };

s20.addText('Thank You!', {
  x: 1.0,
  y: 2.2,
  w: 11.3,
  h: 1.0,
  fontSize: 54,
  bold: true,
  color: COLOR_WHITE,
  fontFace: 'Outfit',
  align: 'center'
});

s20.addText('Questions & Feedback', {
  x: 1.0,
  y: 3.3,
  w: 11.3,
  h: 0.5,
  fontSize: 20,
  color: '93C5FD',
  fontFace: 'Outfit',
  align: 'center'
});

s20.addText('Bhanu Shankar | github.com/bhanugbs2/skillswap.git', {
  x: 1.0,
  y: 4.5,
  w: 11.3,
  h: 0.4,
  fontSize: 14,
  color: COLOR_WHITE,
  fontFace: 'Inter',
  align: 'center'
});

s20.notes = "Thank you for your time. I invite questions and feedback from the review panel.";


// ====================================================
// SAVE PRESENTATION FILE
// ====================================================
const outputPath = path.join(__dirname, '../SkillSwap_Presentation.pptx');
pres.writeFile({ fileName: outputPath })
  .then(() => {
    console.log(`✅ PowerPoint presentation created successfully at: ${outputPath}`);
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Failed to save PowerPoint file:', err);
    process.exit(1);
  });
