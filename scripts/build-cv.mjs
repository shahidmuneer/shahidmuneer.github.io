// Rebuild with npm install && npm run build:cv. Paper metadata comes from index.html.
import fs from 'node:fs';
import { PDFDocument, StandardFonts, rgb, PDFName, PDFString } from 'pdf-lib';

const doc = await PDFDocument.create();
doc.setTitle('Muhammad Shahid Muneer | Curriculum Vitae');
doc.setAuthor('Muhammad Shahid Muneer');
doc.setSubject('Research, publications, professional experience and academic service');
const regular = await doc.embedFont(StandardFonts.Helvetica);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
const ink = rgb(.094,.165,.25), muted = rgb(.32,.38,.46), blue = rgb(.14,.35,.65), line = rgb(.85,.89,.93);
const W = 595.28, H = 841.89, M = 46, width = W - 2*M;
let page, y;
const clean = value => value.replace(/&amp;/g,'&').replace(/<[^>]+>/g,'').replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').trim();
function text(value, {size=10, font=regular, color=ink, gap=5, leading=size*1.43, x=M, max=width}={}) {
  const words=clean(value).split(' '); let current='', lines=[];
  for(const word of words){const next=current?current+' '+word:word;if(font.widthOfTextAtSize(next,size)>max&&current){lines.push(current);current=word;}else current=next;}
  if(current)lines.push(current);
  for(const row of lines){if(y<53)throw new Error('CV page overflow: '+value);page.drawText(row,{x,y,size,font,color});y-=leading;}
  y-=gap;
}
function link(label,url){const start=y;text(label,{size:9,color:blue,gap:4});const annotation=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[M,start-2,M+regular.widthOfTextAtSize(label,9),start+10],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(url)}});const ref=doc.context.register(annotation);const annots=page.node.lookup(PDFName.of('Annots'));if(annots)annots.push(ref);else page.node.set(PDFName.of('Annots'),doc.context.obj([ref]));}
function newPage(label){page=doc.addPage([W,H]);y=H-M;page.drawRectangle({x:M,y:H-28,width:32,height:3,color:blue});text(label?'MUHAMMAD SHAHID MUNEER':'CURRICULUM VITAE',{size:9,font:bold,color:muted,gap:8});if(label)text(label,{size:23,font:bold,gap:19});}
function section(title){y-=4;text(title,{size:12,font:bold,color:blue,gap:4});page.drawLine({start:{x:M,y:y+3},end:{x:W-M,y:y+3},thickness:.65,color:line});y-=6;}
function entry(title,meta,body){text(title,{size:10.6,font:bold,gap:1,leading:13});text(meta,{size:9,color:muted,gap:2,leading:12});text(body,{size:9.6,gap:6,leading:12.5});}

newPage('');
text('Muhammad Shahid Muneer',{size:26,font:bold,gap:8});
text('PhD Student | Research Assistant | Generative AI Engineer',{size:10.5,color:blue,gap:4});
text('Current: PhD Student, Sungkyunkwan University (Secure Machines Lab), Suwon, South Korea',{size:10,font:bold,color:ink,gap:7});
text('Suwon, South Korea | +82 10 9749 2296 | Born 22 November 1996',{size:9,color:muted,gap:2});
link('m.shahidmuneer88@gmail.com','mailto:m.shahidmuneer88@gmail.com');
link('Google Scholar: aOz3PaoAAAAJ','https://scholar.google.com/citations?user=aOz3PaoAAAAJ');
text('AAAI membership: 657313',{size:9,color:muted,gap:4});
link('ACM author profile: 99661385046','https://dl.acm.org/profile/99661385046');
link('LinkedIn: muhammad-shahid-muneer-825689119','https://www.linkedin.com/in/muhammad-shahid-muneer-825689119');
link('Homepage: shahidmuneer.github.io','https://shahidmuneer.github.io');
section('Research profile');
text('Applied research in multimodal deepfake detection, interpretable forgery localization, generative AI safety, and scalable vision-language systems. Experience connects academic research in South Korea with generative AI engineering for a US product team.',{size:9.5,gap:4});
section('Education');
entry('PhD Student (current) | Sungkyunkwan University | Suwon, South Korea','Doctor of Engineering in Computer Science | In progress | GPA: 4.37/4.50','Research: deepfake detection, agentic AI, multimodal learning, and generative AI.');
entry('Bahria University Islamabad, Lahore Campus','M.S. in Computer Science | Dec 2019 - Dec 2022 | GPA: 3.47/4.00','Thesis: Deepfake Prevention for Videos using Deep Learning and Encryption Techniques.');
entry('COMSATS University Islamabad, Virtual Campus','B.S. in Software Engineering | Dec 2014 - Sep 2019 | GPA: 3.01/4.00','Islamabad, Pakistan.');
section('Professional experience');
entry('PhD Student and Research Assistant | Sungkyunkwan University','Mar 2024 - present | Suwon, South Korea','Multimodal deepfake detection and generation; autoencoders, vision-language models, and LLM correlation signals for detection.');
entry('Backend Engineer, Generative AI | Akool.com','Mar 2022 - Mar 2024 | Part-time, remote | Los Angeles / Bay Area, USA','R&D for generative AI systems; computer vision pipelines and model training in Python.');
entry('IT Assistant | Lahore High Court','Oct 2018 - Jan 2024 | Lahore, Pakistan','Operations and IT support for the Case Flow Management System.');
entry('Software Engineer | Sessions Courts Khanewal','Oct 2015 - Dec 2018 | Khanewal, Pakistan','Developed court case-flow software, a centralized database and reporting pipeline, and an Android application.');
entry('Software Developer | Upwork and Fiverr','Dec 2014 - Mar 2023 | Lahore, Pakistan','Freelance software development and web services.');

newPage('Publications & manuscripts');
text('11 papers listed | Each record shows its venue and status (accepted, published or submitted).',{size:9.5,color:muted,gap:15});
const html=fs.readFileSync('index.html','utf8');
const articles=[...html.matchAll(/<article\b([^>]*class="paper-card[^\"]*"[^>]*)>([\s\S]*?)<\/article>/g)];
if(articles.length!==11)throw new Error('Expected 11 publication records');
for(const [index,match] of articles.entries()){
  const body=match[2];
  const title=clean(body.match(/<h3>([\s\S]*?)<\/h3>/)[1]);
  const authors=clean(body.match(/<p class="authors">([\s\S]*?)<\/p>/)[1]).split(' - ')[0];
  const venue=clean(body.match(/<span class="venue">([\s\S]*?)<\/span>/)[1]);
  const status=match[1].includes('data-status="submission"')?'Conference submission':(match[1].includes('data-status="accepted"')||body.includes('Accepted'))?'Accepted':venue.startsWith('PeerJ')?'Journal article':venue.startsWith('WDC')?'Workshop paper':'Conference paper';
  const first=match[1].includes('data-first="true"')?' | First author':'';
  text(`${index+1}. ${title}`,{size:10.1,font:bold,gap:2,leading:13.2});
  text(authors,{size:9.1,color:muted,gap:2,leading:12});
  text(`${venue} | ${status}${first}`,{size:8.6,color:blue,gap:3,leading:11});
  const doi=body.match(/href="(https:\/\/doi.org\/[^\"]+)"/);
  if(doi)link(doi[1].replace('https://doi.org/','doi: '),doi[1]);
  y-=7;
}

newPage('Service & professional profile');
section('Academic service');
text('Program Committee: AAAI 2027, ICASSP 2027, ICASSP 2026, MMM 2026, WDC 2025.',{size:10,gap:5});
text('Reviewer: WSDM 2027, AAAI 2026, ACM MM 2024, WWW 2024, WDC 2025.',{size:10,gap:5});
text('Peer review and academic service: remote, January 2024 - present.',{size:9,color:muted,gap:6});
section('Volunteering & mentoring');
text('IJCAI 2024: conference volunteer, Jeju Island, South Korea (August 2024).',{size:9.5,gap:6});
text('Bahria University Lahore: research support and undergraduate project mentoring (December 2021 - present).',{size:9.5,gap:6});
text('Sessions Courts Khanewal: court process automation and mobile app support (June 2018 - present).',{size:9.5,gap:6});
section('Challenge results & scholarships');
text('1st place | IEDAL2 Image Edit Detection and Localization Challenge (Part 2), ICIP 2026. UL Research Institutes, Digital Safety Research Institute. Tampere, Finland.',{size:9.5,gap:6});
text('2nd place | SAFE Image Edit Detection and Localization Challenge 2025, WACV 2026. UL Research Institutes, Digital Safety Research Institute. Tucson, Arizona, USA.',{size:9.5,gap:6});
text('3rd place | Grand Challenge on Multimedia Verification (MV2026), ICMR 2026. Amsterdam, Netherlands.',{size:9.5,gap:6});
text('SKKU Excellence Scholarship; BK21 Scholarship (South Korea); 6th-semester full fee waiver at Bahria University Lahore; half fee waiver in BS Software Engineering at COMSATS University Islamabad.',{size:9.5,gap:6});
section('Skills');
text('Research: deep learning, multimodal deepfake detection, agentic AI, LLMs, image processing, scientific writing.',{size:9.5,gap:5});
text('Engineering: Python, PyTorch, TensorFlow, Keras, Pandas, LangChain, Django, Laravel, Vue.js, React.js, Node.js, API integration.',{size:9.5,gap:5});
text('Cloud: AWS (EC2, S3, Lambda), Google Cloud Platform, deployment, model serving, MLOps.',{size:9.5,gap:5});
text('Tools: LaTeX, Adobe Photoshop and Illustrator, Microsoft Office, Google Workspace.',{size:9.5,gap:5});
text('Professional: teamwork, active listening, decision-making, creativity, problem solving.',{size:9.5,gap:5});
text('Languages: Saraiki (native), Urdu (C2), English (C1), Korean (basic).',{size:9.5,gap:5});
section('Certifications');
text('Deep Learning Specialization | Coursera, Andrew Ng | 2022-2023.\nAdobe Illustrator Course | Fiverr.',{size:9.5,gap:5});
section('References');
text('Simon S. Woo, PhD | Advisor | Department of Computer Science and Engineering, DashLab, Sungkyunkwan University, South Korea | swoo@g.skku.edu',{size:9,gap:5});
text('Leo Tsourides | AI/RL/ML Expert, MIT-affiliated labs / DeepHow | leo.tsourides@deephow.com',{size:9,gap:5});
text('Dr. Iram Noreen | Bahria University Islamabad, Lahore Campus | iram.bulc@bahria.edu.pk',{size:9,gap:5});

for(const [index,p] of doc.getPages().entries()){
  p.drawLine({start:{x:M,y:37},end:{x:W-M,y:37},color:line,thickness:.65});
  p.drawText('DECEMBER 2, 2026  |  MUHAMMAD SHAHID MUNEER',{x:M,y:23,font:regular,size:7,color:muted});
  p.drawText(`${index+1} / ${doc.getPageCount()}`,{x:W-M-22,y:23,font:regular,size:7,color:muted});
}
fs.writeFileSync('uploads/Cv_Shahid.pdf',await doc.save());
console.log(`Updated uploads/Cv_Shahid.pdf (${doc.getPageCount()} pages)`);
