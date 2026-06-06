
import re

file_path = r'c:\Users\srini\it-infra-erp-frontend-develop\it-infra-erp-frontend-develop\src\app\features\assets\company-assets\company-asset-form\company-asset-form.component.ts'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

template_start = -1
template_end = -1
for i, line in enumerate(lines):
    if 'template: `' in line:
        template_start = i
    if template_start != -1 and '`' in line and i > template_start:
        template_end = i
        break

template = "".join(lines[template_start:template_end+1])
template = template[template.find('`')+1 : template.rfind('`')]

# Remove comments
template = re.sub(r'<!--.*?-->', '', template, flags=re.DOTALL)

# Find all tags, including self-closing ones
# This regex finds <tag ... > or </tag>
tags = re.findall(r'<(/?[a-zA-Z][\w-]*)\b[^>]*>', template)

stack = []
self_closing = ['input', 'img', 'br', 'hr', 'path', 'col', 'base', 'link', 'meta', 'param', 'source', 'track', 'wbr']

for tag_name in tags:
    if tag_name.startswith('/'):
        closing_tag = tag_name[1:]
        if not stack:
            print(f"Unexpected closing tag: </{closing_tag}>")
        else:
            opening_tag = stack.pop()
            if opening_tag != closing_tag:
                print(f"Mismatched tag: <{opening_tag}> closed by </{closing_tag}>")
                # Try to recover by popping until we find a match
                # (but for now just report)
    else:
        if tag_name not in self_closing:
            stack.append(tag_name)

if stack:
    print(f"Unclosed tags: {stack}")
else:
    print("All tags are balanced")
