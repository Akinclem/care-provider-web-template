import "dotenv/config";
import { PrismaClient } from "../generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) {
    console.error("❌ Missing DATABASE_URL or DIRECT_URL");
    process.exit(1);
}

const pool = new pg.Pool({ connectionString, ssl: { rejectUnauthorized: false } });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as any);

async function main() {
    console.log("🚀 Seeding Blog Posts...");

    const blogs = [
        {
            title: "Understanding ACEs (Adverse Childhood Experiences) and Identifying the Signs",
            slug: "understanding-aces-and-identifying-signs",
            excerpt: "Adverse Childhood Experiences (ACEs) have a profound and lasting impact on a person's life. Learn how to recognize the signs and implement trauma-informed care.",
            category: "Care Advice",
            published: true,
            featured: true,
            readingTime: 6,
            tags: JSON.stringify(["Mental Health", "ACEs", "Trauma-Informed Care", "Safeguarding"]),
            content: `
<h2>What are ACEs?</h2>
<p>Adverse Childhood Experiences (ACEs) are highly stressful, and potentially traumatic, events or situations that occur during childhood and/or adolescence. They can be single events, or prolonged threats to, and breaches of, a young person’s safety, security, trust or bodily integrity.</p>
<p>ACEs generally fall into three categories:</p>
<ul>
    <li><strong>Abuse:</strong> Physical, emotional, or sexual abuse.</li>
    <li><strong>Neglect:</strong> Physical or emotional neglect.</li>
    <li><strong>Household Adversity:</strong> Growing up in a household with domestic violence, substance misuse, mental illness, parental separation, or an incarcerated household member.</li>
</ul>
<p>The impact of ACEs can be profound. They can alter the development of the brain and immune system, leading to long-term physical and mental health issues, challenges in building relationships, and difficulties in regulating emotions.</p>

<h2>How to Identify Individuals Suffering from ACEs</h2>
<p>As care professionals, it's crucial to look beyond immediate behavior and understand the underlying trauma. People suffering from the long-term effects of ACEs may not explicitly talk about their childhood, but they often present with specific signs:</p>
<ol>
    <li><strong>Emotional Dysregulation:</strong> Difficulty managing emotions, extreme mood swings, frequent outbursts of anger, or an inability to self-soothe.</li>
    <li><strong>Hypervigilance:</strong> Being constantly on edge, startling easily, or displaying extreme anxiety in relatively safe environments. This is a survival mechanism developed from living in a state of constant threat.</li>
    <li><strong>Difficulty with Trust and Relationships:</strong> A profound reluctance to trust care workers or authorities. They may push people away, struggle with boundaries, or exhibit extreme attachment and fear of abandonment.</li>
    <li><strong>Physical Health Issues:</strong> A higher prevalence of chronic conditions such as autoimmune diseases, heart disease, unexplained chronic pain, or frequent illnesses due to a chronically stressed immune system.</li>
    <li><strong>Coping Mechanisms:</strong> Using substances, engaging in self-harm, or developing eating disorders as a way to numb or control the overwhelming internal pain and anxiety.</li>
    <li><strong>Dissociation:</strong> Spacing out, disconnecting from reality, or appearing "absent" during conversations, especially when under stress.</li>
</ol>

<h2>Trauma-Informed Care Approach</h2>
<p>Identifying these signs means changing our perspective from <em>"What is wrong with you?"</em> to <em>"What happened to you?"</em>.</p>
<p>At Care Business Group, we advocate for a trauma-informed approach. This involves creating safe environments, prioritizing transparency, giving individuals choices and control over their care, and focusing on their resilience and strengths rather than just their vulnerabilities.</p>
            `
        },
        {
            title: "The Weight of Compliance: Monitoring, Investigation, and Workforce Impact",
            slug: "care-inspectorate-sssc-burden-workforce",
            excerpt: "Examining how the rigorous monitoring by the Care Inspectorate and SSSC investigations into ASP and wilful neglect impact the care workforce.",
            category: "Industry News",
            published: true,
            featured: false,
            readingTime: 8,
            tags: JSON.stringify(["Compliance", "Care Inspectorate", "SSSC", "ASP", "Workforce Wellbeing"]),
            content: `
<h2>The Current Regulatory Landscape</h2>
<p>The care sector in Scotland operates under rigorous scrutiny, primarily driven by the <strong>Care Inspectorate</strong> and the <strong>Scottish Social Services Council (SSSC)</strong>. This strict oversight is fundamentally necessary to ensure the safety, dignity, and wellbeing of vulnerable individuals, particularly concerning Adult Support and Protection (ASP) and the prevention of wilful neglect.</p>
<p>However, the sheer weight of this monitoring and the intensity of subsequent investigations are creating a profound ripple effect across the care workforce.</p>

<h2>The Burden of Monitoring and Investigation</h2>
<p>When allegations of wilful neglect or ASP concerns arise, the Care Inspectorate and SSSC must act decisively. Investigations are, by nature, exhaustive. They require:</p>
<ul>
    <li>Extensive documentation reviews (care plans, daily logs, MAR sheets).</li>
    <li>Staff interviews and witness statements.</li>
    <li>Intense scrutiny of managerial oversight and reporting protocols.</li>
</ul>
<p>While this process is designed to protect service users, the investigative burden placed on care services is immense. Managers find themselves pulled away from front-line support to manage compliance paperwork, while care staff operate under a microscope.</p>

<h2>The Effect on the Workforce</h2>
<p>The psychological and operational impact on the workforce is significant:</p>

<h3>1. High Anxiety and "Defensive Caring"</h3>
<p>Staff often feel that they are guilty until proven innocent. This fear of making a mistake or being reported to the SSSC leads to "defensive caring" - where staff prioritize documentation over genuine human interaction, fearing that undocumented care is equivalent to neglected care.</p>

<h3>2. Burnout and Attrition</h3>
<p>The stress of an ongoing investigation, combined with the daily pressures of care work, accelerates burnout. Good carers, fearing the career-ending implications of an SSSC investigation over a minor oversight, are leaving the sector in pursuit of less heavily regulated professions.</p>

<h3>3. Managerial Strain</h3>
<p>Service managers bear the brunt of the monitoring burden. The constant demand to provide evidence of compliance can consume their working hours, reducing their capacity to mentor staff, improve service quality, and foster a positive workplace culture.</p>

<h3>4. Recruitment Challenges</h3>
<p>The public nature of SSSC fitness-to-practise hearings, combined with the known pressures of Care Inspectorate grading, acts as a deterrent to new recruits.</p>

<h2>Finding the Balance</h2>
<p>To sustain the workforce, the sector must find a balance. Regulators and care providers must collaborate to ensure that while vulnerable adults are fiercely protected, the professionals dedicating their lives to care are also supported. This means shifting from a culture of blame and punitive action to one of continuous learning, supportive supervision, and proportionate investigation.</p>
            `
        },
        {
            title: "Driving Compliance: Using Supervision, Appraisals, and Improvement Plans",
            slug: "driving-compliance-supervision-appraisals",
            excerpt: "How to effectively utilize supervision, appraisals, and service improvement plans to maintain high standards and prepare for Care Inspectorate inspections.",
            category: "Company Updates",
            published: true,
            featured: false,
            readingTime: 7,
            tags: JSON.stringify(["Compliance", "Care Inspectorate", "Service Improvement", "Staff Development"]),
            content: `
<h2>Proactive Preparation for the Care Inspectorate</h2>
<p>Waiting for a Care Inspectorate notification before focusing on compliance is a reactive strategy that often leads to poor grades and panicked staff. True compliance is an everyday culture, not an event.</p>
<p>The most effective tools a care service has to drive this culture of continuous compliance are <strong>supervision, appraisals, and Service Improvement Plans (SIPs)</strong>.</p>

<h2>1. Effective Supervision: The Front-Line Defense</h2>
<p>Supervision should never be a tick-box exercise. It is the most critical touchpoint between management and front-line staff.</p>
<p><strong>How to use it for compliance:</strong></p>
<ul>
    <li><strong>Audit in Real-Time:</strong> Use supervision to randomly sample a carer’s documentation (e.g., daily notes, MAR sheets). Address gaps immediately rather than waiting for an inspector to find them.</li>
    <li><strong>Identify Knowledge Gaps:</strong> Ask scenario-based questions related to Adult Support and Protection (ASP) or infection control. If a staff member struggles, you can assign targeted training before it becomes a compliance issue.</li>
    <li><strong>Support Wellbeing:</strong> Burnout leads to mistakes, and mistakes lead to compliance failures (and potential SSSC referrals). Use supervision to genuinely check on staff wellbeing and manage their workload.</li>
</ul>

<h2>2. Appraisals: Setting the Standard</h2>
<p>While supervision handles the day-to-day, annual appraisals look at the bigger picture of a staff member's competency and alignment with the Health and Social Care Standards.</p>
<p><strong>How to use it for compliance:</strong></p>
<ul>
    <li><strong>Reflective Practice:</strong> Require staff to bring examples of how they have met specific Care Inspectorate standards over the year.</li>
    <li><strong>Target Setting:</strong> Link individual goals to the overall service goals. If your service was told to improve medication management in the last inspection, make medication competency a key appraisal target for all relevant staff.</li>
    <li><strong>Professional Registration:</strong> Ensure SSSC registration conditions and continuous learning requirements (PRTL) are being met and documented.</li>
</ul>

<h2>3. The Service Improvement Plan (SIP): Your Roadmap to Grade 5/6</h2>
<p>A Service Improvement Plan should be a living, breathing document, constantly updated based on audits, feedback, and previous inspection requirements.</p>
<p><strong>How to use it for compliance:</strong></p>
<ul>
    <li><strong>The "You Said, We Did" Approach:</strong> The Care Inspectorate loves to see responsiveness. Use your SIP to document feedback from service users and relatives, and clearly track the actions taken to improve the service based on that feedback.</li>
    <li><strong>Track Recommendations:</strong> If you received recommendations or requirements in your last inspection, they should be the priority items on your SIP. Assign specific owners and deadlines.</li>
    <li><strong>Evidence of Leadership:</strong> A well-maintained SIP is the ultimate proof of good leadership and management (Key Question 2). It shows inspectors that you know your service's weaknesses and are actively managing them.</li>
</ul>

<h2>Conclusion</h2>
<p>When supervision checks the daily standards, appraisals build long-term competency, and the SIP guides the strategic vision, a care service becomes naturally compliant. When the Care Inspectorate arrives, there is no need to panic - you simply show them the culture of continuous improvement you run every single day.</p>
            `
        }
    ];

    let seeded = 0;
    for (const blog of blogs) {
        await prisma.blogPost.upsert({
            where: { slug: blog.slug },
            update: blog,
            create: blog,
        });
        console.log(`✅ Seeded blog: ${blog.title}`);
        seeded++;
    }

    console.log(`\n✨ Done! Seeded ${seeded} blog posts.\n`);
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e.message || e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
