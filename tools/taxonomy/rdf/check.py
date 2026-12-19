"""Standards-aware RDF check for the heat taxonomy downloads (Prompt 06). Development only.

usage: python check.py <dir> <concept-id>
<dir> holds scheme.ttl, scheme.jsonld and truth.nt (the release's own triples, written by tools/taxonomy/release-06.js).
Prints one JSON object: the triple counts, whether Turtle, JSON-LD and the truth are isomorphic graphs, and the rows
of SPARQL queries on one published term (its label, broader and related terms, scheme membership).
"""
import json, sys
from rdflib import Graph
from rdflib.compare import isomorphic, to_isomorphic, graph_diff

d, cid = sys.argv[1], sys.argv[2]
g = {}
for name, fmt in (("ttl", "turtle"), ("jsonld", "json-ld"), ("truth", "nt")):
    path = {"ttl": "scheme.ttl", "jsonld": "scheme.jsonld", "truth": "truth.nt"}[name]
    gr = Graph()
    gr.parse(f"{d}/{path}", format=fmt)
    g[name] = gr

def diff(a, b):
    _, x, y = graph_diff(to_isomorphic(a), to_isomorphic(b))
    return {"onlyFirst": len(x), "onlySecond": len(y), "example": [str(t) for t in list(x)[:1] + list(y)[:1]]}

q = """
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
SELECT ?c ?label ?scheme WHERE { ?c skos:notation "%s" ; skos:prefLabel ?label ; skos:inScheme ?scheme . FILTER(lang(?label) = "en") }
""" % cid
rows = [[str(x) for x in r] for r in g["ttl"].query(q)]
qb = """
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
SELECT ?rel ?id ?label WHERE { ?c skos:notation "%s" .
  { ?c skos:broader ?o . BIND("broader" AS ?rel) } UNION { ?o skos:broader ?c . BIND("narrower" AS ?rel) }
  UNION { ?c skos:related ?o . BIND("related" AS ?rel) } UNION { ?o skos:related ?c . BIND("related" AS ?rel) }
  ?o skos:notation ?id ; skos:prefLabel ?label . } ORDER BY ?rel ?id
""" % cid
links = [[str(x) for x in r] for r in g["ttl"].query(qb)]
qs = """
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
SELECT (COUNT(DISTINCT ?c) AS ?n) WHERE { ?c a skos:Concept }
"""
nconcepts = int(list(g["ttl"].query(qs))[0][0])
import rdflib
print(json.dumps({
    "parser": "rdflib " + rdflib.__version__,
    "triples": {k: len(v) for k, v in g.items()},
    "isomorphic": {"turtle_vs_truth": isomorphic(g["ttl"], g["truth"]), "jsonld_vs_truth": isomorphic(g["jsonld"], g["truth"]), "turtle_vs_jsonld": isomorphic(g["ttl"], g["jsonld"])},
    "diff": {"turtle_vs_truth": diff(g["ttl"], g["truth"]), "jsonld_vs_truth": diff(g["jsonld"], g["truth"])},
    "sparql": {"concept": cid, "term": rows, "links": links, "concepts": nconcepts},
}))
