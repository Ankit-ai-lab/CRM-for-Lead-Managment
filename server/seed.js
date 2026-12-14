/* Seed a demo account with realistic sample data.
   Usage: npm run seed
   Only the demo user's own records are replaced; other users are untouched. */
import mongoose from "mongoose";
import { connectDB } from "./src/config/db.js";
import { User } from "./src/models/User.js";
import { Lead } from "./src/models/Lead.js";
import { Contact } from "./src/models/Contact.js";
import { Note } from "./src/models/Note.js";
import { Task } from "./src/models/Task.js";

const DEMO_EMAIL = "ankit@ankitcrm.com";
const DEMO_PASSWORD = "Test@1234";

const DAY = 86400000;
const daysAgo = (n) => new Date(Date.now() - n * DAY);
const slug = (s) => s.toLowerCase().replace(/[^a-z]/g, "");

// [name, company, stage, priority, source, value, ageDays]
const LEADS = [
  ["Dribbble Design", "Acme Corp", "New", "High", "Website", 89345, 8],
  ["Google Pay", "Globex", "Qualified", "High", "Referral", 124000, 20],
  ["Amazon Shopping", "Initech", "Proposal", "Medium", "Cold Outreach", 32123, 35],
  ["Stripe", "Umbrella Co", "Won", "High", "Event", 76500, 60],
  ["Notion", "Soylent", "New", "Low", "Social", 12400, 4],
  ["Figma", "Hooli", "Qualified", "Medium", "Website", 54000, 14],
  ["Linear", "Pied Piper", "Proposal", "High", "Referral", 98000, 28],
  ["Slack", "Vehement", "Lost", "Low", "Cold Outreach", 21000, 95],
  ["Vercel", "Massive Dynamic", "Won", "High", "Referral", 143000, 110],
  ["Airtable", "Wayne Ent.", "Qualified", "High", "Event", 67000, 18],
  ["Datadog", "Stark Industries", "New", "Medium", "Website", 45000, 2],
  ["Snowflake", "Cyberdyne", "Proposal", "High", "Referral", 152000, 48],
  ["HubSpot", "Tyrell Corp", "Won", "Medium", "Event", 88000, 150],
  ["Asana", "Aperture Labs", "Qualified", "Low", "Social", 30000, 22],
  ["Zoom", "Oscorp", "New", "Medium", "Cold Outreach", 26000, 6],
  ["GitLab", "LexCorp", "Lost", "Low", "Website", 18000, 70],
];

// [name, title, company, tags, favorite]
const CONTACTS = [
  ["Olivia Bennett", "VP of Sales", "Acme Corp", ["decision-maker", "warm"], true],
  ["Noah Carter", "CTO", "Globex", ["technical", "champion"], true],
  ["Emma Walsh", "Procurement Manager", "Initech", ["finance"], false],
  ["Liam Foster", "Founder", "Umbrella Co", ["executive"], false],
  ["Ava Mitchell", "Head of Operations", "Hooli", ["warm"], false],
  ["Ethan Brooks", "Product Lead", "Pied Piper", ["champion", "technical"], true],
  ["Sophia Reed", "Marketing Director", "Wayne Ent.", ["influencer"], false],
  ["Mason Hayes", "CFO", "Cyberdyne", ["finance", "executive"], false],
  ["Isabella Diaz", "Head of Growth", "Stark Industries", ["vip", "warm"], false],
  ["Lucas Park", "Engineering Manager", "Tyrell Corp", ["technical"], false],
];

// [content, leadName, pinned, ageDays]
const NOTES = [
  ["Decision expected end of month. Loop in a solutions engineer for the technical review.", "Google Pay", true, 3],
  ["Pricing pushback on the Pro tier — prepare an ROI one-pager before the next call.", "Amazon Shopping", false, 6],
  ["Champion is leaving the company; identify a backup stakeholder ASAP.", "Linear", true, 9],
  ["Security questionnaire + SOC 2 report requested. Sent to the trust center.", "Snowflake", false, 12],
  ["Great discovery call — strong interest in the analytics module.", "Dribbble Design", false, 1],
  ["Expansion likely next quarter — multi-year deal already signed.", "Vercel", false, 18],
  ["Scheduling a technical deep-dive with the engineering team.", "Airtable", false, 5],
  ["Early stage, budget unconfirmed. Re-engage in two weeks.", "Notion", false, 2],
];

// [title, priority, status, dueInDays (negative = overdue), leadName]
const TASKS = [
  ["Send proposal follow-up to Initech", "High", "Pending", -2, "Amazon Shopping"],
  ["Schedule technical deep-dive with Wayne Ent.", "Medium", "In Progress", 3, "Airtable"],
  ["Quarterly check-in with Massive Dynamic", "Low", "Pending", 7, "Vercel"],
  ["Draft ROI one-pager for Initech", "High", "Completed", -4, "Amazon Shopping"],
  ["Negotiate pricing with Cyberdyne", "High", "Pending", 0, "Snowflake"],
  ["Share case study with Globex", "Medium", "Pending", 1, "Google Pay"],
  ["Confirm contract redlines with Pied Piper", "High", "In Progress", -1, "Linear"],
  ["Book discovery call with Oscorp", "Low", "Pending", 5, "Zoom"],
  ["Send security docs to Cyberdyne", "Medium", "Completed", -8, "Snowflake"],
  ["Re-engage stalled deal at Soylent", "Low", "Pending", 14, "Notion"],
];

/* Insert through the raw collection so the historical createdAt/updatedAt
   dates are kept (Mongoose timestamps would overwrite them with "now"). */
async function insertWithDates(Model, docs) {
  const objects = docs.map((d) => new Model(d).toObject());
  await Model.collection.insertMany(objects);
  return objects;
}

async function seed() {
  await connectDB();

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (user) {
    const owner = user._id;
    await Promise.all([Lead, Contact, Note, Task].map((M) => M.deleteMany({ owner })));
  } else {
    user = await User.create({
      name: "Ankit Gupta",
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      company: "Ankit CRM",
    });
  }
  const owner = user._id;

  const leads = await insertWithDates(
    Lead,
    LEADS.map(([name, company, status, priority, source, value, age], i) => ({
      owner,
      name,
      company,
      status,
      priority,
      source,
      value,
      email: `${slug(name)}@${slug(company)}.com`,
      phone: `+1 555 0${101 + i}`,
      notes: status === "Won" ? "Closed — annual contract signed." : "Active opportunity in the pipeline.",
      tags: ["saas"],
      order: i,
      createdAt: daysAgo(age),
      updatedAt: daysAgo(Math.floor(age / 4)),
    }))
  );
  const leadId = Object.fromEntries(leads.map((l) => [l.name, l._id]));

  await insertWithDates(
    Contact,
    CONTACTS.map(([name, title, company, tags, favorite], i) => ({
      owner,
      name,
      title,
      company,
      tags,
      favorite,
      email: `${name.split(" ")[0].toLowerCase()}@${slug(company)}.com`,
      phone: `+1 555 0${101 + i}`,
      notes: favorite ? "Primary point of contact." : "",
      createdAt: daysAgo((i + 1) * 7),
      updatedAt: daysAgo((i + 1) * 7),
    }))
  );

  await insertWithDates(
    Note,
    NOTES.map(([content, lead, pinned, age]) => ({
      owner,
      content,
      lead: leadId[lead],
      pinned,
      createdAt: daysAgo(age),
      updatedAt: daysAgo(age),
    }))
  );

  await insertWithDates(
    Task,
    TASKS.map(([title, priority, status, due, lead], i) => ({
      owner,
      title,
      priority,
      status,
      dueDate: new Date(Date.now() + due * DAY),
      relatedLead: leadId[lead],
      completedAt: status === "Completed" ? daysAgo(1) : null,
      createdAt: daysAgo((i + 1) * 2),
      updatedAt: daysAgo((i + 1) * 2),
    }))
  );

  console.log(`Seeded ${LEADS.length} leads, ${CONTACTS.length} contacts, ${NOTES.length} notes, ${TASKS.length} tasks`);
  console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
