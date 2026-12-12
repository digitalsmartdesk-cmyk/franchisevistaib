#!/usr/bin/env python3
"""Generate the page folders for every brand listed in assets/brands.js.
Run from this folder:  python3 build.py
To add a brand: add an entry to assets/brands.js, run this script, upload the new folders."""
import re, os, sys

root = os.path.dirname(os.path.abspath(__file__))
brands_js = open(os.path.join(root, "assets", "brands.js"), encoding="utf-8").read()
pairs = re.findall(r'slug:\s*"([a-z0-9-]+)",\s*code:\s*"([a-z0-9]+)"', brands_js)
slugs = [p[0] for p in pairs]
codes = dict(pairs)
if len(set(codes.values())) != len(codes): sys.exit("Enquiry codes must be unique")
if len(pairs) != len(re.findall(r'slug:', brands_js)): sys.exit("Every brand needs a slug and a code")
reserved = {"assets", "enquiry", "screening"}
bad = [s for s in slugs if s in reserved]
if bad: sys.exit("Reserved slug(s): " + ", ".join(bad))

def head(title, depth_note=""):
    return ('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
            '<meta name="robots" content="noindex">\n<title>%s</title>\n'
            '<link rel="stylesheet" href="/assets/style.css">\n</head>\n<body>\n' % title)

def scripts(slug, extra):
    return ('<script>window.BRAND_SLUG="%s";</script>\n<script src="/assets/brands.js"></script>\n'
            '<script src="/assets/common.js"></script>\n%s</body>\n</html>\n' % (slug, extra))

def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w", encoding="utf-8").write(text)

import shutil
enq = os.path.join(root, "enquiry")
if os.path.isdir(enq): shutil.rmtree(enq)  # remove stale enquiry folders before rebuilding
for s in slugs:
    # enquiry page: generic wording, no brand name in the design
    write(os.path.join(root, "enquiry", codes[s], "index.html"),
          head("Franchise Enquiry") +
          '<div class="top"><div class="eb">Franchise enquiry</div><h1>Franchise enquiry</h1>'
          '<p>Tell us a little about yourself and your plans. It takes about two minutes, and we will come back to you personally.</p></div>\n'
          '<div class="wrap" id="view"></div>\n' + scripts(s, '<script src="/assets/enquiry.js"></script>\n'))
    # screening page
    write(os.path.join(root, "screening", s, "index.html"),
          head("Franchise Lead Screening") +
          '<div class="top"><div class="eb" id="brandtag">Franchise leads</div><h1>Franchise lead screening</h1>'
          '<p>Paste the enquiries sent to you, review each candidate, tick off your checks and record a decision. '
          'Everything stays in this browser on this device. When you decide, send the result back to us on WhatsApp with one tap.</p></div>\n'
          '<div class="wrap wide" id="app"></div>\n' +
          scripts(s, '<script>if(BRAND)document.getElementById("brandtag").textContent=BRAND.name+" · franchise leads";</script>\n<script src="/assets/screening.js"></script>\n'))
    # one landing page per brand with two boxes
    landing = ('<div class="top"><div class="eb">Franchise leads</div><h1 id="h"></h1>'
               '<p>Everything you need for franchise enquiries, in one place.</p></div>\n<div class="wrap wide" id="v"></div>\n'
               '<script>window.BRAND_SLUG="%s";</script>\n<script src="/assets/brands.js"></script>\n<script src="/assets/common.js"></script>\n'
               '<script>\n'
               'const v=document.getElementById("v");\n'
               'if(!BRAND){invalidLink(v);}else{\n'
               'document.title=BRAND.name+" · Franchise leads";document.getElementById("h").textContent=BRAND.name;\n'
               'v.append(el("div",{class:"choices"},\n'
               ' el("a",{class:"choice",href:"/enquiry/"+BRAND.code+"/",target:"_blank",rel:"noopener noreferrer"},el("div",{class:"ic",text:"📝"}),el("h2",{text:"Fill an enquiry"}),el("p",{text:"Enter a prospect\'s details. They are sent to us on WhatsApp."}),el("span",{class:"go",text:"Open the enquiry form →"})),\n'
               ' el("a",{class:"choice",href:"/screening/"+BRAND.slug+"/",target:"_blank",rel:"noopener noreferrer"},el("div",{class:"ic",text:"✅"}),el("h2",{text:"Screen leads"}),el("p",{text:"Paste the enquiries we send you, review them and send your decision back."}),el("span",{class:"go",text:"Open the screening tool →"}))));\n'
               '}\n</script>\n</body>\n</html>\n') % s
    write(os.path.join(root, s, "index.html"), head("Franchise leads") + landing)

write(os.path.join(root, "index.html"), head("Franchise Partners") +
      '<div class="top"><div class="eb">Franchise partners</div><h1>Franchise partners</h1></div>\n'
      '<div class="wrap"><div class="card"><p>Please open the link that FranchiseVista shared with you.</p></div></div>\n</body>\n</html>\n')
print("Built", len(slugs), "brands:", ", ".join(slugs))
