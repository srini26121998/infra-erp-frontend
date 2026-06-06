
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

if template_start == -1:
    print("Template not found")
    exit()

template_lines = lines[template_start:template_end+1]

stack = []
for i, line in enumerate(template_lines):
    line_num = template_start + i + 1
    # Find all tags in this line
    tags = re.findall(r'<(/?[\w-]+)', line)
    for tag in tags:
        if tag in ['path', 'svg', 'app-toast', 'app-button', 'app-input', 'app-stepper', 'form', 'h1', 'h2', 'h3', 'p', 'span', 'button', 'select', 'option']:
            continue
        if tag.startswith('/'):
            closing_tag = tag[1:]
            if closing_tag != 'div': continue
            if not stack:
                print(f"L{line_num}: Unexpected closing tag </{closing_tag}>")
            else:
                opening_tag, op_line = stack.pop()
                # print(f"L{line_num}: Closed <{opening_tag}> from L{op_line}")
        else:
            if tag != 'div': continue
            # Check for self-closing div (rare but possible in some regex)
            if '/>' in line and f'<{tag}' in line:
                continue
            stack.append((tag, line_num))

if stack:
    print("Unclosed tags:")
    for tag, line in stack:
        print(f"L{line}: <{tag}>")
else:
    print("All divs are balanced")
