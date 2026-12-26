# -*- coding: utf-8 -*-
"""Python 3 side of the test bridge: holds the real UNO objects.

It opens a fresh copy of a document, then serves requests from the Python 2.7
process that runs the port, one JSON object per line.
"""
import importlib.util
import json
import os
import subprocess
import sys

import uno

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
LO = os.path.join(os.path.dirname(os.path.dirname(ROOT)), "LibreOffice")
spec = importlib.util.spec_from_file_location("probe", os.path.join(LO, "audit", "live_probe.py"))
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)

OBJECTS = {}


def encode(value):
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, (tuple, list)):
        return {"tuple": [encode(v) for v in value]}
    if isinstance(value, uno.Enum):
        return {"enum": [value.typeName, value.value]}
    OBJECTS[len(OBJECTS)] = value
    return {"ref": len(OBJECTS) - 1}


def decode(value):
    if isinstance(value, dict):
        if "ref" in value:
            return OBJECTS[value["ref"]]
        if "enum" in value:
            return uno.Enum(*value["enum"])
        return tuple(decode(v) for v in value["tuple"])
    return value


def handle(request, context):
    op = request["op"]
    if op == "uno":
        args = [decode(a) for a in request["args"]]
        if request["name"] == "getComponentContext":
            return {"value": encode(context)}
        return {"value": encode(getattr(uno, request["name"])(*args))}
    target = OBJECTS[request["ref"]]
    if op == "eq":
        return {"value": bool(target == OBJECTS[request["other"]])}
    if op == "get":
        value = getattr(target, request["name"])
        if callable(value) and type(value).__name__ == "PyUNO_callable":
            return {"method": True}
        return {"value": encode(value)}
    if op == "set":
        setattr(target, request["name"], decode(request["value"]))
        return {"value": None}
    return {"value": encode(getattr(target, request["name"])(*[decode(a) for a in request["args"]]))}


def serve(python2, package_path, macro, document, context):
    """Run one macro of the port under Python 2 against ``document``; return its outcome."""
    OBJECTS.clear()
    OBJECTS[0] = document
    child = subprocess.Popen([python2, "-B", os.path.join(HERE, "client.py"), package_path, macro],
                             stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8")
    try:
        for line in child.stdout:
            request = json.loads(line)
            if request["op"] == "done":
                return request.get("error")
            try:
                reply = handle(request, context)
            except AttributeError as problem:
                reply = {"missing": str(problem)}
            except Exception as problem:  # handed back to the port as an exception
                reply = {"raise": "%s: %s" % (type(problem).__name__, problem)}
            child.stdin.write(json.dumps(reply) + "\n")
            child.stdin.flush()
        return "the Python 2 process ended early"
    finally:
        child.kill()
        child.wait()
