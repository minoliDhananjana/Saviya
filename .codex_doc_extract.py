from pathlib import Path
import json, sys
from docx import Document

def iter_block_items(parent):
    from docx.document import Document as _Document
    from docx.table import Table
    from docx.text.paragraph import Paragraph
    from docx.oxml.table import CT_Tbl
    from docx.oxml.text.paragraph import CT_P
    parent_elm = parent.element.body if isinstance(parent, _Document) else parent._tc
    for child in parent_elm.iterchildren():
        if isinstance(child, CT_P):
            yield Paragraph(child, parent)
        elif isinstance(child, CT_Tbl):
            yield Table(child, parent)

def extract(path):
    doc = Document(path)
    out = {"path": str(path), "sections": len(doc.sections), "blocks": [], "headers": [], "footers": []}
    for block in iter_block_items(doc):
        if hasattr(block, "text"):
            out["blocks"].append({"type": "p", "style": block.style.name if block.style else None, "text": block.text})
        else:
            rows=[]
            for row in block.rows:
                rows.append([cell.text for cell in row.cells])
            out["blocks"].append({"type": "table", "rows": rows})
    for sec in doc.sections:
        out["headers"].append([p.text for p in sec.header.paragraphs])
        out["footers"].append([p.text for p in sec.footer.paragraphs])
    return out

for arg in sys.argv[1:]:
    p=Path(arg)
    print(json.dumps(extract(p), ensure_ascii=False, indent=2))
