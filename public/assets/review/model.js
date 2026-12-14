/*
  Leeds Review Guarantee: the model behind Civic Paper No. 03.
  Two parts share this file: the Leeds algorithm map (SYSTEMS, rated against CONDITIONS)
  and the review capacity test (compute). One source of truth for the paper (/review/),
  the map page (/review/model/) and the check script (scripts/check-papers.mjs).
*/

export const VERSION = '0.9.3';
export const CHECKED = '14 December 2026';

/* What the public record shows for each system. y = shown, p = partly shown, n = not found, u = system not confirmed. */
export const STATES = { y: 'Shown publicly', p: 'Partly shown', n: 'Not found', u: 'Not known if in use' };

/* The eight conditions, adapted from CH-002, Charter for Algorithmic Presence in Civic Life. */
export const CONDITIONS = [
  ['rec', 'Published record', 'What the system is and what it does is published, in a record anyone can read.'],
  ['own', 'Named owner', 'A named post is responsible for the system and can be contacted.'],
  ['role', 'Role stated', 'It is stated whether the system assists, advises, flags, prioritises or decides.'],
  ['rev', 'Review described', 'It is published how people check the system’s output and overrule it.'],
  ['chal', 'Challenge route', 'There is a published way to challenge the system’s part in a decision.'],
  ['fair', 'Fairness published', 'Testing for unfair effects on different groups is published.'],
  ['date', 'Review date', 'A date is set by which use must be approved again or stop.'],
  ['ind', 'Independent check', 'A body independent of the user has examined it.']
];
export const CKEYS = CONDITIONS.map(c => c[0]);

export const BODIES = [
  ['lcc', 'Leeds City Council'],
  ['wyp', 'West Yorkshire Police and the Home Office'],
  ['dwp', 'Department for Work and Pensions'],
  ['nhs', 'NHS in Leeds'],
  ['unk', 'Not yet known']
];
export const ROLES = {
  assists: 'Assists: drafts or summarises; people decide',
  advises: 'Advises: gives a score or view that people weigh',
  flags: 'Flags: picks out people, cases or matches for a person to look at',
  prioritises: 'Prioritises: sorts or routes people, shaping what happens next',
  decides: 'Decides: the outcome follows from the system unless someone steps in'
};
export const STATUS = { pub: 'Published', der: 'Derived', ass: 'Assumption', gap: 'Gap' };
export const LIFE = { live: 'In use', trial: 'Trial', planned: 'Planned', unknown: 'Not known' };

/*
  The map. Each system: [id, name, body, area, role, life, what it does, facts [[text, [sources]]], ratings, evidence].
  Ratings record only what the public record shows as of CHECKED. "Not found" is not a claim that something does not exist.
  Evidence: for every condition rated shown (y) or partly shown (p), one sentence saying what the record shows, with its sources.
*/
const S = (id, name, body, area, role, life, what, facts, c, basis = {}) => ({ id, name, body, area, role, life, what, facts, c, basis });
const R = s => Object.fromEntries(CKEYS.map((k, i) => [k, s[i]]));

export const SYSTEMS = [
  S('xylo', 'Xylo Core, planning applications', 'lcc', 'Planning', 'assists', 'live',
    'Checks planning applications for completeness, finds relevant planning history and policy, and drafts routine letters and report sections, which officers review and approve before use.',
    [['The council handles over 6,000 planning applications a year.', ['lga-xylo']], ['The council’s published record names a senior responsible owner and the supplier, Xylo AI Ltd.', ['atrs-xylo']]],
    R('yyyyppnn'), {
      rec: ['Leeds City Council has published an algorithmic transparency record for the tool.', ['atrs-xylo']],
      own: ['The record names the Head of Development Management as senior responsible owner, with a contact address.', ['atrs-xylo']],
      role: ['The record says the tool assists officers and gives no recommendation to approve or refuse.', ['atrs-xylo']],
      rev: ['Officers must review every suggestion and can ignore or override it; an audit log records activity.', ['atrs-xylo']],
      chal: ['The record says standard planning appeals are unchanged, but gives no way to challenge the tool’s part.', ['atrs-xylo']],
      fair: ['The record says the tool is checked automatically for bias, but publishes no results.', ['atrs-xylo']]
    }),
  S('mic', 'Money Information Centre chatbot', 'lcc', 'Money advice', 'assists', 'live',
    'Answers questions on the council’s Money Information Centre website. A user who is not satisfied can contact the council.',
    [['The published record says the supplier, Kainos, has full data access to run the service.', ['atrs-mic']]],
    R('yyyppppn'), {
      rec: ['Leeds City Council has published an algorithmic transparency record for the chatbot.', ['atrs-mic']],
      own: ['The record names the Chief Officer for Community Hubs, Welfare and Business Support as senior responsible owner, with contact details.', ['atrs-mic']],
      role: ['The record says the chatbot gives information, not financial advice, and that no decisions are made from it.', ['atrs-mic']],
      rev: ['Staff review feedback and transcripts; the record describes no way to correct an answer.', ['atrs-mic']],
      chal: ['Users can contact the council or send feedback; the chatbot cannot pass a user to a person.', ['atrs-mic']],
      fair: ['The record says fairness testing found no stable biased patterns, without saying how it was tested.', ['atrs-mic']],
      date: ['The record describes a six-week pilot with a review at the end, but gives no dates.', ['atrs-mic']]
    }),
  S('ctax', 'Council tax processing', 'lcc', 'Council tax', 'decides', 'live',
    'Some council tax processes, including applying single person discount and recording people moving home, are now automated.',
    [['The council’s privacy notice says these processes are automated and that some cases need a person to make the final decision. It does not say which.', ['lcc-ctax']]],
    R('pnppnnnn'), {
      rec: ['The council’s privacy notice says some council tax processes are automated; there is no transparency record.', ['lcc-ctax']],
      role: ['The notice lists the automated processes but not which outcomes follow without a person.', ['lcc-ctax']],
      rev: ['The notice says some cases need a person to make the final decision, without saying which.', ['lcc-ctax']]
    }),
  S('bus', 'Bus lane and bus gate cameras', 'lcc', 'Transport', 'decides', 'live',
    'Number-plate cameras detect vehicles in bus lanes and bus gates and record the evidence for penalty charge notices.',
    [['When enforcement began in August 2011, the cameras issued £60 penalty charges automatically.', ['yp-bus2011']], ['The council issued 31,761 bus lane penalties in 2021/22.', ['yep-bus']], ['25 former Clean Air Zone cameras were converted for bus lane enforcement; the software is proprietary, so only the supplier could convert them.', ['lcc-cam']], ['A bus stopping at a bus stop was fined in error; the council cancelled the notice.', ['bus-error']], ['Number-plate cameras began enforcing two School Streets in 2026.', ['lcc-school']]],
    R('pnpnpnnn'), {
      rec: ['A council report describes converting cameras for bus lane enforcement; there is no transparency record.', ['lcc-cam']],
      role: ['Reporting when enforcement began said the cameras issued penalties automatically; the council does not say whether staff now check each one.', ['yp-bus2011']],
      chal: ['Drivers can view the evidence and appeal the penalty, but no route addresses the camera system’s part.', ['lcc-appeal']]
    }),
  S('nfi', 'National Fraud Initiative matching', 'dwp', 'Fraud checks', 'flags', 'live',
    'Compares information the council holds, including council tax discounts and benefit claims, with other public records to find possible fraud and error. Leeds must take part.',
    [['The national exercise runs every two years, with single person discount matching every year.', ['nfi-notice']], ['Responsibility moved from the Cabinet Office to the Department for Work and Pensions in July 2026.', ['nfi-dwp']], ['The council states that taking part is mandatory.', ['lcc-nfi']]],
    R('ypyppnnn'), {
      rec: ['The Government publishes a privacy notice explaining the matching, and the council explains its part.', ['nfi-notice', 'lcc-nfi']],
      own: ['The council sends matches to a key contact in Internal Audit; no responsible post or contact is published.', ['lcc-nfi']],
      role: ['The notice says matching makes no decisions: a match only shows an inconsistency to investigate.', ['nfi-notice']],
      rev: ['The notice says investigating a match needs human decision-making, but not how matches are checked.', ['nfi-notice', 'lcc-nfi']],
      chal: ['The council’s page links to its general complaints process; there is no route specific to the matching.', ['lcc-nfi']]
    }),
  S('ucadv', 'Universal Credit advances model', 'dwp', 'Benefits', 'flags', 'live',
    'A machine-learning model risk-scores requests for Universal Credit advance payments before payment. High-risk requests go to a DWP agent.',
    [['DWP made 1.3 million advances worth £700 million in 2025/26.', ['dwp-eff']], ['DWP’s assessment for 2025/26 says the model is not working as effectively as it could for non-UK nationals and couples.', ['dwp-eff']], ['About 7,000 requests flagged by the model were rejected after review over three years, saving under £5 million.', ['csw']], ['An earlier fairness analysis found the model was selecting people from some groups more than others.', ['cw-dwp']], ['The Independent Monitoring Authority looked into concerns about the model and took no further action.', ['ima']]],
    R('ypyypypp'), {
      rec: ['DWP has published an algorithmic transparency record for the model.', ['dwp-atrs']],
      own: ['The record names the head of the Integrated Risk and Intelligence Service as owner, but gives no contact.', ['dwp-atrs']],
      role: ['The record says the model flags requests for a person to review and makes no automated decisions.', ['dwp-atrs']],
      rev: ['A DWP employee reviews all the information and decides; reviewers are not told the model made the referral.', ['dwp-atrs']],
      chal: ['The record says payment decisions can be appealed as standard, with no process specific to the model.', ['dwp-atrs']],
      fair: ['DWP publishes a yearly fairness assessment, including statistical analysis by group.', ['dwp-fair', 'dwp-atrs']],
      date: ['The record describes regular assessments of the model, but no date by which its use must be approved again.', ['dwp-atrs']],
      ind: ['The Independent Monitoring Authority looked into concerns about the model and took no further action.', ['ima']]
    }),
  S('hbaa', 'Housing Benefit risk scores', 'dwp', 'Benefits', 'prioritises', 'live',
    'DWP gives each housing benefit claim a risk score and sends lists of flagged claims to councils for review.',
    [['About 33,200 Leeds households claimed housing benefit in September 2022.', ['obs-hb']], ['DWP assumes every council takes part unless it gives exceptional reasons; its circular for 2026/27 lists Leeds City Council in an annex. We found no statement from the council.', ['hbaa-circ']]],
    R('pnypnnnn'), {
      rec: ['Described in a DWP circular to councils and in legal commentary; there is no transparency record.', ['hbaa']],
      role: ['DWP gives every housing benefit claim a risk score and sends lists of flagged claims to councils.', ['hbaa']],
      rev: ['Councils review the flagged claims; how they check them is not published.', ['hbaa']]
    }),
  S('lfr', 'Live facial recognition vans', 'wyp', 'Policing', 'flags', 'live',
    'Cameras on police vans scan people passing and alert officers to possible matches with people who are wanted.',
    [['Wanted people have been arrested after alerts from the vans.', ['yep-lfr']], ['First deployed in November 2025, including on Briggate in Leeds.', ['ms-lfr']], ['113 arrests in the first 12 months, according to the force.', ['idt-lfr']], ['The Information Commissioner’s audit gave the force “reasonable” assurance.', ['bu-ico']], ['Discussed by the Joint Independent Ethics Committee before roll-out.', ['jiec-lfr']]],
    R('ppypnnny'), {
      rec: ['The force’s plans were discussed in public committee papers and reported; there is no transparency record.', ['jiec-lfr', 'idt-lfr']],
      own: ['West Yorkshire Police is named as the user; no responsible post or contact is published.', ['jiec-lfr']],
      role: ['A possible match generates an alert for officers to review before they act.', ['idt-lfr']],
      rev: ['Officers review alerts before acting, but how they check a match is not published.', ['idt-lfr']],
      ind: ['The Information Commissioner audited the force’s use and gave reasonable assurance; the ethics committee discussed it before roll-out.', ['bu-ico', 'jiec-lfr']]
    }),
  S('rfr', 'Retrospective facial recognition', 'wyp', 'Policing', 'flags', 'live',
    'Trained operators search a still image against the Police National Database. The algorithm lists the most similar faces.',
    [['The Police National Database holds over 16.5 million facial records.', ['post-frt']], ['At a lower setting, the false positive rate was 0.04% for white subjects, 4% for Asian and 5.5% for black subjects.', ['ms-lfr']], ['The Information Commissioner said it learned of this historical bias only in December 2025.', ['ico-npl']], ['In November 2026 the Home Office said a new algorithm had been independently tested and would be available to forces from 2027; it did not publish the results.', ['ho-frt']], ['The Home Office says no decision is made by the algorithm alone.', ['npl']], ['West Yorkshire Police has used this tool; the Information Commissioner’s audit gave the force “reasonable” assurance.', ['jiec-fr', 'bu-ico']]],
    R('ypypnyny'), {
      rec: ['The Home Office and Parliament’s science office describe the database search and how results are used.', ['npl', 'post-frt']],
      own: ['The Home Office provides the search with police chiefs; no responsible post is named.', ['npl']],
      role: ['The Home Office says results are intelligence, not evidence, and no decision is made by the algorithm alone.', ['npl']],
      rev: ['Nationally, trained operators check results before investigators see them; the force has not published its own procedure.', ['npl', 'post-frt']],
      fair: ['The National Physical Laboratory’s testing of accuracy across groups is published.', ['npl', 'ms-lfr']],
      ind: ['The testing was independent, and the Information Commissioner’s audit gave the force reasonable assurance.', ['npl', 'bu-ico']]
    }),
  S('oifr', 'Facial recognition on police phones', 'wyp', 'Policing', 'flags', 'planned',
    'Officers would photograph a person and check their identity on the spot.',
    [['The force has said it is working with the Home Office to bring this to the front line.', ['jiec-fr']], ['Documents show the force has explored the plans.', ['liberty']]],
    R('pnnnnnnn'), {
      rec: ['The force told its ethics committee it is working with the Home Office to bring this to officers.', ['jiec-fr', 'liberty']]
    }),
  S('daat', 'Domestic Abuse Assessment Tool', 'wyp', 'Policing', 'advises', 'trial',
    'A machine-learning model predicts whether a domestic abuse incident will be followed within 12 months by a further, more serious one. Officers use the score alongside their own assessment.',
    [['Trained on about 250,000 cases; a six-month trial was due to start in Leeds.', ['ico-sbx']], ['A supervisor would review cases the tool rates higher than the existing checklist, and the Information Commissioner recommended recording when officers disagree with the score.', ['ico-sbx']], ['The Information Commissioner advised the force to publish fairness information.', ['ico-sbx']]],
    R('pnyynppy'), {
      rec: ['Described in the Information Commissioner’s sandbox report; the force has not published its own record.', ['ico-sbx']],
      role: ['Officers make their own risk assessment first; the score is one factor they weigh.', ['ico-sbx']],
      rev: ['Officers must justify their assessment against the score, and a supervisor would review cases the tool rates higher.', ['ico-sbx']],
      fair: ['Bias testing across groups is under way, with no results published; the Commissioner advised publishing it.', ['ico-sbx']],
      date: ['The trial was to run for six months with a 12-month review period, but no dates are published.', ['ico-sbx']],
      ind: ['The Information Commissioner examined it in its regulatory sandbox, giving advice rather than approval.', ['ico-sbx']]
    }),
  S('asvat', 'Anti-social behaviour and vulnerability tool', 'wyp', 'Policing', 'flags', 'live',
    'Every three minutes it pulls in closed anti-social behaviour incidents and links them to people and places, flagging repeat victims, offenders and locations for officers.',
    [['188,242 logs passed through it between 2019 and November 2023.', ['cop-asvat']], ['Its data can be shared with the local authority.', ['cop-asvat']]],
    R('ppypnnnn'), {
      rec: ['Described in a College of Policing practice entry; there is no transparency record.', ['cop-asvat']],
      own: ['The entry gives a named contact at the force, not a responsible post.', ['cop-asvat']],
      role: ['It flags repeat victims, offenders and places; a neighbourhood sergeant decides the response.', ['cop-asvat']],
      rev: ['Officers manage the flags daily, but how they check them is not described.', ['cop-asvat']]
    }),
  S('path', 'NHS 111 triage (NHS Pathways)', 'nhs', 'Health', 'prioritises', 'live',
    'Non-clinical call handlers at NHS 111 follow NHS Pathways, a national decision support system, to assess symptoms and decide where callers are sent.',
    [['Yorkshire Ambulance Service runs NHS 111 for Yorkshire and the Humber.', ['yas-111']], ['NHS 111 uses the NHS Pathways clinical decision support system to triage calls.', ['wr-111']], ['A national clinical governance group oversees changes to its content.', ['rcgp']]],
    R('ypypnnny'), {
      rec: ['NHS England describes NHS Pathways, and published research explains how calls are triaged.', ['nhsd-path', 'wr-111']],
      own: ['The Department of Health and Social Care owns the system and NHS England delivers it; no responsible post or contact is published.', ['nhsd-path']],
      role: ['Each call ends in a disposition that sets the service and how soon; it supports triage rather than diagnosis.', ['wr-111']],
      rev: ['Clinical advisers join about one call in six, and a national group of royal colleges reviews the content.', ['wr-111', 'rcgp']],
      fair: ['An equality analysis of NHS 111 was published in 2012, but it looked at who used the service, not at the triage system’s outcomes by group.', ['nhs111-aie']],
      ind: ['A national clinical governance group of medical royal colleges gives independent oversight of the content.', ['rcgp']]
    }),
  S('cxr', 'AI chest X-ray reading', 'nhs', 'Health', 'assists', 'live',
    'Reads chest X-rays at Leeds Teaching Hospitals as a “second pair of eyes” for clinicians, flagging up to 85 kinds of finding.',
    [['The trust performs over 135,000 chest X-rays a year.', ['ltht-cxr']], ['The radiology department has a multidisciplinary AI board with patient and public involvement.', ['ltht-board']], ['A platform monitors the third-party algorithms the trust uses.', ['ltht-nt']]],
    R('ypyynpnp'), {
      rec: ['The trust has announced the tool and published its framework for assessing AI.', ['ltht-cxr', 'ltht-board']],
      own: ['The trust names a consultant radiologist as clinical lead, with no contact route.', ['ltht-cxr']],
      role: ['The trust describes it as a second pair of eyes for clinicians.', ['ltht-cxr']],
      rev: ['The trust’s framework describes benchmarking each tool before clinical use and monitoring it for drift.', ['ltht-board']],
      fair: ['The framework recommends checking performance across patient groups, but no results are published.', ['ltht-board']],
      ind: ['A vendor-neutral platform monitors the trust’s third-party algorithms; no independent evaluation is published.', ['ltht-nt']]
    }),
  S('tortus', 'Ambient voice notes in A&E', 'nhs', 'Health', 'assists', 'trial',
    'Listens to emergency department consultations and drafts the clinical notes for doctors to check.',
    [['A trial cut paperwork time by 61%, saving an average of 13 minutes per consultation.', ['yep-tortus']]],
    R('ppypnnnn'), {
      rec: ['Reported in the local press; there is no transparency record.', ['yep-tortus']],
      own: ['Reporting names the doctor who led the pilot; no responsible post or contact is published.', ['yep-tortus']],
      role: ['It drafts clinical notes, which clinicians check and finalise.', ['yep-tortus']],
      rev: ['Clinicians manually check the notes, but how is not described.', ['yep-tortus']]
    }),
  S('notes', 'AI note-taking in social care', 'unk', 'Social care', 'assists', 'unknown',
    'Tools that record and summarise social workers’ conversations with the people they support. Many councils use them; whether Leeds does is not published.',
    [['One such tool, Magic Notes, was piloted by over 100 councils.', ['nesta']], ['A study across 17 councils found potentially harmful misrepresentations in official care records.', ['ada']]],
    R('uuuuuuuu'))
];

/* Sources cited by the map entries and their evidence; the build counts these as cited even where the paper text does not. */
/* Summary of the map: how many confirmed systems show each condition publicly. */
export function summary() {
  const known = SYSTEMS.filter(s => s.life !== 'unknown');
  const count = (k, v) => known.filter(s => s.c[k] === v).length;
  const by = Object.fromEntries(CKEYS.map(k => [k, { y: count(k, 'y'), p: count(k, 'p'), n: count(k, 'n') }]));
  const score = s => CKEYS.reduce((a, k) => a + (s.c[k] === 'y' ? 1 : s.c[k] === 'p' ? 0.5 : 0), 0);
  const bodies = Object.fromEntries(BODIES.map(([b]) => [b, SYSTEMS.filter(s => s.body === b).length]));
  return {
    total: SYSTEMS.length, known: known.length, unknown: SYSTEMS.length - known.length,
    by, bodies, score, policing: known.filter(s => s.body === 'wyp').length,
    full: known.filter(s => CKEYS.every(k => s.c[k] === 'y')).length,
    decideOrPrioritise: known.filter(s => s.role === 'decides' || s.role === 'prioritises').length,
    best: Math.max(...known.map(score)), mean: known.reduce((a, s) => a + score(s), 0) / known.length
  };
}

/* The review capacity test. Is there enough time for the human check to be real? */
export const PRESETS = {
  a: { name: 'Room to think', note: 'Illustrative', cases: 2000, staff: 2, hours: 1200, need: 20, err: 10, skill: 90 },
  b: { name: 'Stretched', note: 'Illustrative', cases: 8000, staff: 2, hours: 1200, need: 20, err: 10, skill: 90 },
  c: { name: 'Formal presence', note: 'Illustrative', cases: 30000, staff: 2, hours: 1200, need: 20, err: 10, skill: 90 }
};
export function compute(s) {
  const minutesAvailable = s.cases > 0 ? s.staff * s.hours * 60 / s.cases : Infinity;
  const ratio = minutesAvailable / s.need;
  const catchRate = (s.skill / 100) * Math.min(1, ratio);
  const wrong = s.cases * s.err / 100;
  const through = wrong * (1 - catchRate);
  const staffNeeded = s.cases * s.need / 60 / s.hours;
  const verdict = ratio >= 1 ? 'real' : ratio >= 0.5 ? 'stretched' : 'formal';
  return { minutesAvailable, ratio, catchRate, wrong, through, staffNeeded, verdict };
}
export const VERDICTS = {
  real: ['Review can be real', 'Reviewers have at least the time a genuine check needs.'],
  stretched: ['Review is stretched', 'Reviewers have between half and all of the time a genuine check needs. Some cases will be waved through.'],
  formal: ['Review is formal', 'Reviewers have less than half the time a genuine check needs. A person is present, but the system is deciding. Formal presence is not review.']
};

export const SOURCES = [
  ['cr-ch002', 'Codified Resonance', 'CH-002, Charter for Algorithmic Presence in Civic Life', 'https://codifiedresonance.com/charters/charter-for-algorithmic-presence-in-civic-life/'],
  ['dua-80', 'legislation.gov.uk', 'Data (Use and Access) Act 2025, section 80 (Articles 22A to 22D of the UK GDPR)', 'https://www.legislation.gov.uk/ukpga/2025/18/section/80'],
  ['dua-comm', 'legislation.gov.uk', 'Data (Use and Access) Act 2025 (Commencement No. 6 and Transitional and Saving Provisions) Regulations 2026', 'https://legislation.gov.uk/uksi/2026/82'],
  ['mishcon', 'Mishcon de Reya', 'Data protection and electronic privacy reform: what’s hot and what’s not', 'https://www.mishcon.com/news/data-protection-and-electronic-privacy-reform-whats-hot-and-whats-not'],
  ['ico-ia', 'Information Commissioner’s Office', 'Update to automated decision-making guidance: draft impact assessment, March 2026', 'https://ico.org.uk/media2/bbzdvqqy/adm-impact-assessment.pdf'],
  ['ico-consult', 'Information Commissioner’s Office', 'Consultation on draft guidance about automated decision-making, including profiling', 'https://ico.org.uk/about-the-ico/ico-and-stakeholder-consultations/2026/03/ico-consultation-on-the-draft-guidance-about-automated-decision-making-including-profiling/'],
  ['ico-strat', 'Information Commissioner’s Office', 'AI and biometrics strategy update, December 2026', 'https://ico.org.uk/about-the-ico/our-information/our-strategies-and-plans/artificial-intelligence-and-biometrics-strategy/ai-and-biometrics-strategy-update-december-2026/'],
  ['bs-ico', 'Burges Salmon', 'Automated decision-making: ICO consults on new guidance following DUAA reforms', 'https://burges-salmon.com/articles/102mruj/automated-decision-making-ico-consults-on-new-guidance-following-duaa-reforms/'],
  ['si-425', 'legislation.gov.uk', 'Data Protection Act 2018 (Code of Practice on Artificial Intelligence and Automated Decision-Making) Regulations 2026', 'https://legislation.gov.uk/uksi/2026/425'],
  ['atrs-ogp', 'Open Government Partnership', 'United Kingdom digital governance story', 'https://www.opengovpartnership.org/united-kingdom-digital-governance-story/'],
  ['atrs-blog', 'Government Digital Service', 'Making the Algorithmic Transparency Recording Standard mandatory across government', 'https://dataingovernment.blog.gov.uk/2025/05/08/making-the-algorithmic-transparency-recording-standard-atrs-mandatory-across-government/'],
  ['atrs-xylo', 'Leeds City Council', 'Algorithmic transparency record: Xylo Core', 'https://www.gov.uk/algorithmic-transparency-records/leeds-city-council-xylo-core'],
  ['atrs-mic', 'Leeds City Council', 'Algorithmic transparency record: Money Information Centre Chatbot', 'https://www.gov.uk/algorithmic-transparency-records/leeds-city-council-money-information-centre-chatbot'],
  ['lga-supplier', 'Local Government Association, iNetwork and Socitm', 'Response to call for views on a code of practice for AI and cyber security', 'https://www.local.gov.uk/our-support/cyber-digital-and-technology/cyber-digital-and-technology-policy-team/ai-cyber-consultation'],
  ['bill-stages', 'UK Parliament', 'Public Authority Algorithmic and Automated Decision-Making Systems Bill [HL]: stages', 'https://bills.parliament.uk/bills/3760/stages'],
  ['lga-xylo', 'Local Government Association', 'Leeds City Council and Xylo: transforming planning with AI', 'https://www.local.gov.uk/case-studies/leeds-city-council-and-xylo-transforming-planning-ai'],
  ['lcc-ctax', 'Leeds City Council', 'Council tax privacy notice', 'https://www.leeds.gov.uk/privacy-and-data/service-privacy-notices/council-tax-privacy/council-tax-notice'],
  ['lcc-nfi', 'Leeds City Council', 'National fraud initiative', 'https://www.leeds.gov.uk/performance-and-spending/national-fraud-data-matching-initiative'],
  ['nfi-notice', 'Public Sector Fraud Authority', 'National Fraud Initiative privacy notice: additional information', 'https://www.gov.uk/government/publications/fair-processing-national-fraud-initiative/national-fraud-initiative-privacy-notice-additional-information'],
  ['nfi-dwp', 'Department for Work and Pensions', 'Privacy notice: NFI council tax evasion (second homes and empty properties) pilot', 'https://www.gov.uk/government/publications/fair-processing-national-fraud-initiative/privacy-notice-nfi-council-tax-evasion-second-homes-and-empty-properties-pilot'],
  ['yep-bus', 'Yorkshire Evening Post', 'Leeds City Council makes over £1.2m from bus lane fines in a year after 31,000 drivers caught', 'https://YorkshireEveningPost.co.uk/news/transport/leeds-city-council-makes-over-ps12m-from-bus-lane-fines-in-a-year-after-31000-drivers-caught-4225115'],
  ['lcc-cam', 'Leeds City Council', 'Conversion of Clean Air Zone cameras into bus lane enforcement cameras: report to the decision maker', 'https://democracy.leeds.gov.uk/documents/s245213/Report.pdf'],
  ['yp-bus2011', 'Yorkshire Post', 'Rogue motorists pay price for abusing city’s bus lanes, 2011', 'https://www.yorkshirepost.co.uk/news/rogue-motorists-pay-price-for-abusing-citys-bus-lanes-1912563'],
  ['lcc-appeal', 'Leeds City Council', 'Appeal a parking fine or penalty charge notice', 'https://www.leeds.gov.uk/parking-roads-and-travel/parking/parking-tickets-and-bus-lane-fines/appeal-a-parking-ticket-or-bus-lane-fine'],
  ['bus-error', 'Yahoo News', 'Bus company slapped with fine after one of its vehicles is caught on camera, in a bus lane', 'https://uk.news.yahoo.com/bus-company-fined-bus-lane-180814855.html'],
  ['lcc-school', 'Leeds City Council', 'Camera enforcement trial launches at two School Streets in Leeds, 25 March 2026', 'https://news.leeds.gov.uk/news/camera-enforcement-trial-launches-at-two-school-streets-in-leeds'],
  ['dwp-fair', 'Department for Work and Pensions', 'Universal Credit advances model: fairness assessment, July 2025', 'https://www.gov.uk/government/publications/fairness-assessment-including-statistical-analysis-of-the-universal-credit-advances-machine-learning-model-1-april-2024-to-31-march-2025/universal-credit-advances-model-fairness-assessment'],
  ['dwp-atrs', 'Department for Work and Pensions', 'Algorithmic transparency record: Universal Credit Advances Model', 'https://www.gov.uk/algorithmic-transparency-records/dwp-universal-credit-advances-model'],
  ['csw', 'Civil Service World', 'What is the cost of DWP’s UC anti-fraud algorithm?', 'https://www.civilserviceworld.com/news/article/what-is-the-cost-of-dwps-uc-antifraud-algorithm'],
  ['cw-dwp', 'Computer Weekly', 'DWP “fairness analysis” reveals bias in AI fraud detection system', 'https://www.computerweekly.com/news/366616983/DWP-fairness-analysis-reveals-bias-in-AI-fraud-detection-system'],
  ['ima', 'Independent Monitoring Authority', 'DWP’s fraud investigations, risk reviews and suspensions of Universal Credit, 6 August 2026', 'https://ima-citizensrights.org.uk/?p=10832'],
  ['dwp-eff', 'Department for Work and Pensions', 'Effectiveness assessment of the Universal Credit advances model, 1 April 2025 to 31 March 2026', 'https://www.gov.uk/government/publications/effectiveness-assessment-including-statistical-analysis-of-the-universal-credit-advances-machine-learning-model-1-april-2025-to-31-march-2026/effectiveness-assessment-of-universal-credit-advances-model'],
  ['hbaa-circ', 'Department for Work and Pensions', 'Housing Benefit circular A2/2026: award accuracy initiative for the year ending March 2027', 'https://www.gov.uk/government/publications/housing-benefit-adjudication-circulars-2026/a22026-housing-benefit-award-accuracy-initiative-for-the-financial-year-ending-march-2027'],
  ['ho-frt', 'Home Office', 'Stronger laws for police using facial recognition technology, 4 November 2026', 'https://www.gov.uk/government/news/stronger-laws-for-police-using-facial-recognition-technology'],
  ['hbaa', 'Counsel', 'Good decision-making: AI and ADM in welfare benefits', 'https://www.counselmagazine.co.uk/articles/good-decision-making-ai-adm-in-welfare-benefits'],
  ['obs-hb', 'Leeds Observatory', 'Leeds poverty fact book: housing benefit and council tax support', 'https://observatory.leeds.gov.uk/leeds-poverty-fact-book/section-5-welfare-benefits-and-universal-credit/'],
  ['ms-lfr', 'Morning Star', 'Tests reveal racial bias in police facial recognition technology', 'https://www.morningstaronline.co.uk/node/244520'],
  ['yep-lfr', 'Yorkshire Evening Post', '82 wanted people caught by facial recognition cameras as deployment continues', 'https://www.yorkshireeveningpost.co.uk/news/crime/82-wanted-people-caught-by-facial-recognition-cameras-8961023'],
  ['idt-lfr', 'ID Tech', 'West Yorkshire Police reports 113 arrests in first year of live face recognition', 'https://idtechwire.com/west-yorkshire-police-reports-113-arrests-in-first-year-of-live-face-recognition/'],
  ['bu-ico', 'Biometric Update', 'UK ICO finds police facial recognition use mostly compliant with data regulations, August 2026', 'https://www.biometricupdate.com/202608/uk-ico-finds-police-facial-recognition-use-mostly-compliant-with-data-regulations'],
  ['jiec-lfr', 'West Yorkshire Joint Independent Ethics Committee', 'Discussion summary: live facial recognition engagement, 18 June 2025', 'https://www.westyorks-ca.gov.uk/media/tlbprr45/180625-discussion-summary-a-lfr-engagement.pdf'],
  ['jiec-fr', 'West Yorkshire Joint Independent Ethics Committee', 'Discussion summary: facial recognition, 12 March 2025', 'https://www.westyorks-ca.gov.uk/media/ervj12zj/120325-discussion-summary-b-facial-recognition.pdf'],
  ['jiec', 'West Yorkshire Combined Authority', 'Joint Independent Ethics Committee: terms of reference', 'https://theauthorityv13.azurewebsites.net/media/t0ifxxpa/jiec-terms-of-reference.docx'],
  ['post-frt', 'Parliamentary Office of Science and Technology', 'Facial recognition technology in policing', 'https://post.parliament.uk/facial-recognition-technology-in-policing/'],
  ['npl', 'Home Office', 'National Physical Laboratory: accuracy and equitability evaluation of the Police National Database algorithm', 'https://www.gov.uk/government/publications/facial-recognition-technology-tests-national-physical-laboratory/summary-accuracy-and-equitability-evaluation-of-cognitec-facevacs-dbscan-id-v55'],
  ['ico-npl', 'Information Commissioner’s Office', 'Statement on the National Physical Laboratory facial recognition technology report, 5 December 2025', 'https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2025/12/statement-on-the-national-physical-laboratory-facial-recognition-technology-report'],
  ['liberty', 'Liberty Investigates', 'Police expand use of facial recognition apps, 5 May 2026', 'https://libertyinvestigates.org.uk/?p=1028'],
  ['ico-sbx', 'Information Commissioner’s Office', 'Regulatory sandbox final report: West Yorkshire Police, October 2025', 'https://cy.ico.org.uk/media2/lo0kqhze/west-yorkshire-police-sandbox-final-report-v10.pdf'],
  ['cop-asvat', 'College of Policing', 'Anti-social behaviour and vulnerability analytical tool (ASVAT)', 'https://www.college.police.uk/print/pdf/node/6871'],
  ['yas-111', 'Yorkshire Ambulance Service NHS Trust', 'Find a Tender notice 019051-2024', 'https://www.find-tender.service.gov.uk/Notice/019051-2024/PDF'],
  ['nhsd-path', 'NHS England Digital', 'NHS Pathways', 'https://digital.nhs.uk/services/nhs-pathways'],
  ['wr-111', 'PLOS ONE (White Rose repository)', 'Healthcare use after NHS 111 calls in Yorkshire', 'https://eprints.whiterose.ac.uk/214543/1/journal.pone.0300193.pdf'],
  ['rcgp', 'Royal College of General Practitioners', 'NHS Pathways national clinical governance group', 'https://rcgp.org.uk/about/committees/nhs-pathways'],
  ['nhs111-aie', 'Department of Health', 'NHS 111: Public Sector Equality Duty analysis of impact on equality, October 2012', 'https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/216968/NHS111AnalysisOfImpactOnEquality20121.pdf'],
  ['ltht-cxr', 'Leeds Teaching Hospitals NHS Trust', 'New AI chest X-ray software to speed up diagnosis and improve patient care at Leeds', 'https://www.leedsth.nhs.uk/news/new-ai-chest-x-ray-software-to-speed-up-diagnosis-and-improve-patient-care-at-leeds/'],
  ['ltht-board', 'White Rose Research Online', 'Establishing a framework for AI technology within the radiology department at a large UK teaching hospital', 'https://eprints.whiterose.ac.uk/id/eprint/242470/1/Establishing%20a%20framework%20for%20development%2C%20prioritization%2C%20and%20assessment%20of%20artificial%20intelligence%20technology%20within%20the%20ra.pdf'],
  ['ltht-nt', 'Leeds Teaching Hospitals NHS Trust', 'Adopting AI at scale with Newton’s Tree platform partnership', 'https://leedsth.nhs.uk/news/leeds-teaching-hospitals-nhs-trust-adopting-ai-at-scale-with-newtons-tree-platform-partnership'],
  ['yep-tortus', 'Yorkshire Evening Post', 'AI tool saves NHS emergency doctors 13 minutes per patient consultation in Leeds', 'https://www.yorkshireeveningpost.co.uk/health/ai-tool-saves-nhs-emergency-doctors-13-minutes-per-patient-consultation-9314331'],
  ['nesta', 'Nesta', 'AI social readiness assessment: Magic Notes', 'https://www.nesta.org.uk/report/ai-sral-magicnotes/'],
  ['ada', 'Local Government Lawyer', 'AI transcription tools in social work introducing new risks, report warns (Ada Lovelace Institute)', 'https://localgovernmentlawyer.co.uk/information-law/398-information-law-news/99713-ai-transcription-tools-in-social-work-introducing-new-risks-to-people-and-society-such-as-bias-and-hallucinations-report-warns2'],
  ['robodebt', 'IAPP', 'Privacy insights from the Australian Royal Commission’s Robodebt investigation', 'https://iapp.org/news/a/privacy-insights-from-australian-royal-commissions-robodebt-investigation'],
  ['robodebt-rc', 'iTnews', 'Robodebt report calls for automated decision-making review body', 'https://www.itnews.com.au/news/robodebt-report-calls-for-automated-decision-making-review-body-597734'],
  ['nl-reg', 'Dutch Digital Government', 'How Amsterdam helped shape the Algorithm Register’s success, 7 April 2026', 'https://www.nldigitalgovernment.nl/featured-stories/how-amsterdam-helped-shape-algorithm-registers-success/'],
  ['moj', 'Ministry of Justice', 'Use of evidence generated by software in criminal proceedings: call for evidence', 'https://www.gov.uk/government/calls-for-evidence/use-of-evidence-generated-by-software-in-criminal-proceedings/use-of-evidence-generated-by-software-in-criminal-proceedings-call-for-evidence']
];
export const SRC = Object.fromEntries(SOURCES.map((s, i) => [s[0], i + 1]));
export const EXTRA_CITED = [...new Set(SYSTEMS.flatMap(s => s.facts.flatMap(f => f[1]).concat(Object.values(s.basis).flatMap(b => b[1]))))];

export const REGISTER = [
  ['Systems on the map', (n => `${n} in use, on trial or planned, and ${SYSTEMS.length - n} whose use in Leeds is not confirmed`)(SYSTEMS.filter(x => x.life !== 'unknown').length), 'der', 'Found in published records, council and police papers, regulator reports and press reporting, December 2026', []],
  ['Leeds City Council algorithmic transparency records', '2', 'pub', 'Xylo Core and the Money Information Centre chatbot', ['atrs-xylo', 'atrs-mic']],
  ['Councils requiring suppliers to declare AI use', '18%', 'pub', 'Survey of councils in England', ['lga-supplier']],
  ['Transparency records mandatory for councils', 'No', 'pub', 'Mandatory for central government only', ['atrs-ogp', 'atrs-blog']],
  ['Test for a solely automated decision', 'No meaningful human involvement', 'pub', 'Article 22A UK GDPR, in force 5 February 2026', ['dua-80', 'dua-comm']],
  ['Police database facial recognition, false positive rate at a lower setting', '0.04% white; 4% Asian; 5.5% black', 'pub', 'National Physical Laboratory, December 2025', ['ms-lfr']],
  ['Ratings on the map', 'Shown, partly shown, not found', 'ass', '“Not found” means the Society could not find it in public. It is not a finding that it does not exist', []],
  ['Hours a reviewer spends reviewing in a year', '1,200', 'ass', 'Review capacity test default. Adjustable', []],
  ['Minutes a genuine review needs', '20', 'ass', 'Review capacity test default. Adjustable, and different for every system', []],
  ['System error rate among flagged cases', '10%', 'ass', 'Review capacity test default. Adjustable', []],
  ['Share of errors a reviewer catches with enough time', '90%', 'ass', 'Review capacity test default. Adjustable', []],
  ['Whether Leeds takes part in housing benefit risk scoring', 'DWP assumes so', 'pub', 'DWP assumes every council takes part unless it gives exceptional reasons; the 2026/27 circular lists Leeds City Council in an annex. No statement from the council found', ['hbaa-circ']],
  ['Whether Leeds uses AI note-taking in social care', 'Unknown', 'gap', 'Not published', []],
  ['Caseloads and reviewer numbers for each system', 'Unknown', 'gap', 'Needed to run the review capacity test on real systems', []]
];

export const fmt = {
  int: v => Math.round(v).toLocaleString('en-GB'),
  pct0: v => Math.round(v * 100) + '%',
  min: v => isFinite(v) ? (v >= 10 ? Math.round(v) : v.toFixed(1)) + ' min' : 'unlimited',
  x: v => isFinite(v) ? v.toFixed(2) + '×' : '—',
  one: v => v.toFixed(1)
};

/* Scenario <-> URL query string for the review capacity test. */
export function toQuery(s) {
  return '?n=' + s.cases + '&s=' + s.staff + '&h=' + s.hours + '&m=' + s.need + '&e=' + s.err + '&k=' + s.skill;
}
export function fromQuery(q) {
  const p = new URLSearchParams(q);
  if (p.get('p') && PRESETS[p.get('p')]) return structuredClone(PRESETS[p.get('p')]);
  if (!p.has('n')) return null;
  const num = (k, d, lo, hi) => { const v = parseFloat(p.get(k)); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  return { cases: num('n', 2000, 0, 200000), staff: num('s', 2, 0.1, 50), hours: num('h', 1200, 100, 1800), need: num('m', 20, 1, 240), err: num('e', 10, 0, 100), skill: num('k', 90, 0, 100) };
}
