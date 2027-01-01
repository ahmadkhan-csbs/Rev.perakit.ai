export async function extractResume(file:File) {
  if (file.size>5*1024*1024) throw Error("Choose a file up to 5 MB.");
  if (/\.(md|txt)$/i.test(file.name)) return (await file.text()).trim();
  if (!/\.pdf$/i.test(file.name)) throw Error("Choose a PDF, TXT or Markdown file.");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs",import.meta.url).toString();
  const task = pdfjs.getDocument({data:await file.arrayBuffer()});
  try {
    const pdf = await task.promise;
    if (pdf.numPages>25) throw Error("Choose a PDF with at most 25 pages.");
    const pages = [];
    for (let n=1; n<=pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const {items} = await page.getTextContent();
      pages.push(items.map(item=>"str" in item ? item.str : "").join(" "));
    }
    return pages.join("\n").trim();
  } finally { await task.destroy(); }
}

const skills = ["JavaScript","TypeScript","React","Next.js","Node.js","Python","Java","Spring Boot","C++",
  "SQL","PostgreSQL","MySQL","MongoDB","Redis","Git","Docker","AWS","Azure","Kubernetes","REST","GraphQL",
  "Machine Learning","Data Analysis","Excel","Power BI","Figma","Leadership","Communication"];
export function compareSkills(resume:string,jd:string) {
  const mentions = (text:string,skill:string) => new RegExp("(^|[^a-z0-9])"+skill.replace(/[.+]/g,"\\$&")+"(?=$|[^a-z0-9])","i").test(text);
  const required = skills.filter(skill=>mentions(jd,skill));
  const found = skills.filter(skill=>mentions(resume,skill));
  return {found:jd.trim()?found.filter(skill=>required.includes(skill)):found,missing:required.filter(skill=>!found.includes(skill))};
}
