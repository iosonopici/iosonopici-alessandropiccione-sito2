"""Solo per l'anteprima: trasforma il modulo Contact Form 7 (scheda Modulo)
in HTML simile a quello che CF7 genera su WordPress, così l'anteprima mostra il modulo vero."""
import re, html, shlex

def _opts(parts):
    o = {'class': [], 'id': None, 'auto': None, 'ph': None, 'vals': [], 'label_el': False}
    i = 0
    while i < len(parts):
        p = parts[i]
        if p.startswith('class:'): o['class'].append(p[6:])
        elif p.startswith('id:'): o['id'] = p[3:]
        elif p.startswith('autocomplete:'): o['auto'] = p[13:]
        elif p == 'use_label_element': o['label_el'] = True
        elif p == 'placeholder': o['ph'] = parts[i + 1]; i += 1
        else: o['vals'].append(p)
        i += 1
    return o

def _field(m):
    kind, req, rest = m.group(1), m.group(2), m.group(3)
    parts = shlex.split(rest.replace("'", "’"))
    name, o = parts[0], _opts(parts[1:])
    o['vals'] = [v.replace("’", "'") for v in o['vals']]
    if o['ph']: o['ph'] = o['ph'].replace("’", "'")
    reqc = ' wpcf7-validates-as-required' if req or kind == 'radio' else ''
    att = (f' id="{o["id"]}"' if o['id'] else '') + (f' autocomplete="{o["auto"]}"' if o['auto'] else '') + \
          (f' placeholder="{html.escape(o["ph"])}"' if o['ph'] else '')
    cls = ' '.join(o['class'])
    if kind in ('text', 'email', 'tel'):
        inner = f'<input type="{kind}" name="{name}" class="wpcf7-form-control wpcf7-{kind}{reqc}"{att} data-req="{1 if req else 0}">'
    elif kind == 'textarea':
        inner = f'<textarea name="{name}" class="wpcf7-form-control wpcf7-textarea"{att} rows="6"></textarea>'
    else:  # radio / checkbox
        t = 'radio' if kind == 'radio' else 'checkbox'
        items = ''.join(
            f'<span class="wpcf7-list-item"><label><input type="{t}" name="{name}{"[]" if t=="checkbox" else ""}" value="{html.escape(v)}">'
            f'<span class="wpcf7-list-item-label">{html.escape(v)}</span></label></span>' for v in o['vals'])
        inner = f'<span class="wpcf7-form-control wpcf7-{kind}{reqc} {cls}" data-req="{1 if (req or kind=="radio") else 0}" data-group="{name}">{items}</span>'
    return f'<span class="wpcf7-form-control-wrap" data-name="{name}">{inner}</span>'

def render(template):
    t = template
    t = re.sub(r'\[acceptance (\w+)\](.*?)\[/acceptance\]',
               lambda m: f'<span class="wpcf7-form-control-wrap" data-name="{m.group(1)}"><span class="wpcf7-form-control wpcf7-acceptance" data-req="1" data-group="{m.group(1)}"><span class="wpcf7-list-item"><label><input type="checkbox" name="{m.group(1)}" value="1"><span class="wpcf7-list-item-label">{m.group(2).strip()}</span></label></span></span></span>', t, flags=re.S)
    t = re.sub(r'\[submit class:(\S+) "([^"]+)"\]', r'<input type="submit" class="wpcf7-form-control wpcf7-submit has-spinner \1" value="\2">', t)
    t = re.sub(r'\[(text|email|tel|textarea|radio|checkbox)(\*?) ([^\]]+)\]', _field, t)
    return ('<div class="wpcf7 js"><form class="wpcf7-form init" novalidate data-ip-mock>' + t +
            '<div class="wpcf7-response-output" aria-hidden="true"></div></form></div>')

def from_file(path):
    s = open(path, encoding='utf-8').read()
    a = s.index('<div class="ip-form__grid">')
    b = s.index('</div>', s.index('<div class="ip-form__send">')) + 6
    return render(s[a:b])

MOCK_JS = r'''(function(){var f=document.querySelector('form[data-ip-mock]');if(!f)return;
f.addEventListener('submit',function(e){e.preventDefault();var ok=true;
f.querySelectorAll('.wpcf7-not-valid-tip').forEach(function(x){x.remove()});
f.querySelectorAll('.wpcf7-not-valid').forEach(function(x){x.classList.remove('wpcf7-not-valid')});
var tip=function(el,t){ok=false;var s=document.createElement('span');s.className='wpcf7-not-valid-tip';s.textContent=t;el.closest('.wpcf7-form-control-wrap').appendChild(s);};
f.querySelectorAll('input[data-req="1"]').forEach(function(i){if(!i.value.trim()){i.classList.add('wpcf7-not-valid');tip(i,'Questo campo manca.')}else if(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value)){i.classList.add('wpcf7-not-valid');tip(i,'Controlla la mail.')}});
f.querySelectorAll('[data-group][data-req="1"]').forEach(function(g){if(!g.querySelector('input:checked'))tip(g,g.classList.contains('wpcf7-acceptance')?'Serve il tuo consenso.':(g.classList.contains('wpcf7-radio')?'Scegli una voce.':'Scegli almeno una voce.'))});
var out=f.querySelector('.wpcf7-response-output');f.classList.remove('init');
if(ok){f.classList.add('sent');out.textContent='Ricevuto. Ti ho mandato una mail di conferma: ti rispondo io, di persona. (Anteprima: nessuna mail è stata inviata.)'}
else{f.classList.remove('sent');out.textContent='Manca qualcosa: controlla i campi segnati in arancio.'}
out.setAttribute('aria-hidden','false');});})();'''
