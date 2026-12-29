from PIL import Image
f=['0','_start','_welle','_uhr','_tor','_druckraum','_ost','_pult','_gitter','_hausm','_boss','_ende']
im=Image.new('RGB',(1400,394*6))
for k,n in enumerate(f): im.paste(Image.open(f'tmp/z{n}.png').convert('RGB').resize((700,394)),((k%2)*700,(k//2)*394))
im.save('tmp/zsheet.png')
