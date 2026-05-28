import re

with open('script.js', 'r') as f:
    js_code = f.read()

with open('index.html', 'r') as f:
    html_code = f.read()

id_regex = r'getElementById\([\'"]([^\'"]+)[\'"]\)'
qs_regex = r'querySelector\([\'"]\.([^\'"]+)[\'"]\)'

js_ids = set(re.findall(id_regex, js_code))
js_classes = set(re.findall(qs_regex, js_code))

print("Checking IDs...")
for i in js_ids:
    if f'id="{i}"' not in html_code:
        print(f"MISSING ID in HTML: {i}")

print("Checking Classes...")
for c in js_classes:
    if f'class="{c}"' not in html_code and f' {c} ' not in html_code and f'"{c} ' not in html_code and f' {c}"' not in html_code:
        print(f"POSSIBLY MISSING CLASS in HTML: {c}")

