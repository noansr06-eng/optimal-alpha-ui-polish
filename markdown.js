// Turns a coach reply into safe HTML. Everything is escaped first; only the tags written here can appear.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function mdInline(t){
  const code=[];
  return t.replace(/`([^`]+)`/g,(_,c)=>`\u0000${code.push(c)-1}\u0000`)
    .replace(/\[([^\]]+)\]\((https?:[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em>$1</em></strong>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/__(.+?)__/g,'<strong>$1</strong>')
    .replace(/(^|[^\w*])\*(?=\S)([^*]*[^\s*])\*(?![\w*])/g,'$1<em>$2</em>').replace(/(^|[^\w])_(?=\S)([^_]*[^\s_])_(?!\w)/g,'$1<em>$2</em>')
    .replace(/\\([*_#`|\-[\]])/g,'$1').replace(/\u0000(\d+)\u0000/g,(_,i)=>`<code>${code[i]}</code>`);
}
// live: the reply is still arriving, so a marker without its partner yet is hidden instead of shown raw.
function md(text,live){
  if(live){if((text.match(/\*\*/g)||[]).length%2)text=text.replace(/\*\*(?![\s\S]*\*\*)/,'');text=text.replace(/(^|\s)(\*|`{1,3}|#{1,6}|\|)\s*$/,'$1')}
  const L=esc(text).replace(/\r/g,'').split('\n'),out=[];let list='',para=[];
  const endP=()=>{if(para.length)out.push(`<p>${mdInline(para.join('<br>'))}</p>`);para=[]};
  const end=()=>{endP();if(list)out.push(`</${list}>`);list=''};
  const cells=l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>mdInline(c.trim()));
  for(let i=0;i<L.length;i++){
    const l=L[i];let m;
    if(/^\s*```/.test(l)){end();const b=[];while(++i<L.length&&!/^\s*```/.test(L[i]))b.push(L[i]);out.push(`<pre>${b.join('\n')}</pre>`);continue}
    if(/^\s*\|.*\|\s*$/.test(l)){end();const rows=[];while(i<L.length&&/^\s*\|/.test(L[i]))rows.push(L[i++]);i--;
      const body=rows.filter(r=>!/^[\s|:-]+$/.test(r)),head=body.length<rows.length;
      out.push(`<div class="tbl"><table>${body.map((r,n)=>`<tr>${cells(r).map(c=>head&&!n?`<th>${c}</th>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`);continue}
    if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)){end();out.push('<hr>');continue}
    if(m=l.match(/^\s*#{1,6}\s+(.*?)\s*#*$/)){end();out.push(`<h4>${mdInline(m[1])}</h4>`);continue}
    if(m=l.match(/^\s*&#62;\s?(.*)/)){end();out.push(`<blockquote>${mdInline(m[1])}</blockquote>`);continue}
    if(m=l.match(/^(\s*)(?:([-*•+])|(\d+)[.)])\s+(.*)/)){
      endP();const kind=m[3]?'ol':'ul',sub=list&&m[1].length>1;
      if(!sub&&list!==kind){end();out.push(`<${list=kind}>`)}
      out.push(`<li${sub?' class="sub"':m[3]?` value="${m[3]}"`:''}>${mdInline(m[4])}</li>`);continue}
    if(!l.trim()){if(list){const n=L.slice(i+1).find(x=>x.trim());if(!n||!/^\s*([-*•+]|\d+[.)])\s/.test(n))end()}else endP();continue}
    if(list)end();para.push(l.trim());
  }
  end();return out.join('');
}
