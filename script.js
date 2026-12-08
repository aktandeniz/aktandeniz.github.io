const recognition=[
"Official state decree confirming Ukrainian citizenship, signed by President Viktor Yushchenko, reflecting formal recognition at the highest state level.",
"State-recognized distinction for contribution to Ukraine’s foreign economic development and leadership in international industrial trade.",
"Formal acknowledgment from the Ambassador of Hungary for sustained contribution to bilateral trade relations and cross-border economic cooperation."
];
const diplomacy=[
"Official award presentation ceremony held at the invitation of His Excellency Ambassador Dr. Ernő Keskeny.",
"Official meeting with Mayor Serhii Sukhomlyn, City of Zhytomyr.",
"Recognized by the Embassy of Hungary with a Certificate of Achievement for distinguished service and outstanding professional contribution.",
"Book presentation with Academician Anatolii Konversky, Dean of the Faculty of Philosophy, Taras Shevchenko National University of Kyiv, Member of the National Academy of Sciences of Ukraine.",
"Meeting with Hennadiy Chyzhykov, President of the Ukrainian Chamber of Commerce and Industry.",
"Presidium meeting of the Kyiv Chamber of Commerce and Industry. Following the vote, the company was admitted as a new member. President Mykola Zasulskyi addressed the audience regarding the Chamber’s objectives, functions, and services."
];
for(const [key,items] of [['recognition',recognition],['diplomacy',diplomacy]]){const grid=document.getElementById(key+'-grid');items.forEach((caption,i)=>{const card=document.createElement('article');const img=document.createElement('img');img.className='photo';img.alt=caption;const placeholder=document.createElement('div');placeholder.className='photo-missing';placeholder.textContent='Original photograph';placeholder.hidden=true;img.onerror=()=>{img.hidden=true;placeholder.hidden=false};img.src='assets/'+key+'-'+String(i+1).padStart(2,'0')+'.jpg';const p=document.createElement('p');p.textContent=caption;card.append(img,placeholder,p);grid.append(card)})}
