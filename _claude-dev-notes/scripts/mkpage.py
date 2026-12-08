import re
s=open('../index.html',encoding='utf-8').read()
s=re.sub(r'<link href="https://fonts.googleapis[^>]*>','',s)
stub=open('three_stub.js').read()
s=s.replace('<script src="three.min.js"></script>','<script>'+stub+'</script>')
s=s.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>','<script>'+stub+'</script>')
open('page.html','w',encoding='utf-8').write(s)
