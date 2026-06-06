
import re

file_path = r'c:\Users\srini\it-infra-erp-frontend-develop\it-infra-erp-frontend-develop\src\app\features\assets\company-assets\company-asset-form\company-asset-form.component.ts'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Extract template content
match = re.search(r'template: `(.*?)`', content, re.DOTALL)
if not match:
    print("Template not found")
    exit()

template = match.group(1)

# Find all tags
tags = re.findall(r'<(/?[\w-]+)', template)

stack = []
for i, tag in enumerate(tags):
    if tag.startswith('/'):
        closing_tag = tag[1:]
        if not stack:
            print(f"Unexpected closing tag: {tag} at index {i}")
        else:
            opening_tag = stack.pop()
            if opening_tag != closing_tag:
                print(f"Mismatched tag: opening <{opening_tag}> closed by </{closing_tag}> at index {i}")
    else:
        # Ignore self-closing tags (simplified)
        if tag not in ['input', 'img', 'br', 'hr']:
            stack.append(tag)

if stack:
    print(f"Unclosed tags: {stack}")
else:
    print("All tags are balanced")
