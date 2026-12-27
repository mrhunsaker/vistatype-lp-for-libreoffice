# -*- coding: utf-8 -*-
"""Python 2.7 side of the test bridge: a stand-in ``uno`` module plus proxies.

Like OpenOffice's bridge, it refuses ``unicode`` where a UNO type name is needed.
"""
from __future__ import absolute_import, print_function

import json
import sys
import types

PIPE_OUT, PIPE_IN = sys.stdout, sys.stdin
sys.stdout = sys.stderr


def ask(request):
    PIPE_OUT.write(json.dumps(request) + "\n")
    PIPE_OUT.flush()
    reply = json.loads(PIPE_IN.readline())
    if "raise" in reply:
        raise RuntimeError(reply["raise"])
    if "missing" in reply:
        raise AttributeError(reply["missing"])
    return reply


def encode(value):
    if isinstance(value, Proxy):
        return {"ref": value._ref}
    if isinstance(value, Enum):
        return {"enum": [value.typeName, value.value]}
    if isinstance(value, (tuple, list)):
        return {"tuple": [encode(v) for v in value]}
    if isinstance(value, str):
        return value.decode("utf-8")
    return value


def decode(value):
    if isinstance(value, dict):
        if "ref" in value:
            return Proxy(value["ref"])
        if "enum" in value:
            return Enum(str(value["enum"][0]), str(value["enum"][1]))
        return tuple(decode(v) for v in value["tuple"])
    return value


class Proxy(object):
    def __init__(self, ref):
        object.__setattr__(self, "_ref", ref)

    def __eq__(self, other):  # the real bridge compares the underlying objects
        return isinstance(other, Proxy) and ask(
            {"op": "eq", "ref": self._ref, "other": other._ref})["value"]

    def __ne__(self, other):
        return not self.__eq__(other)

    def __hash__(self):
        return hash(self._ref)

    def __getattr__(self, name):
        reply = ask({"op": "get", "ref": self._ref, "name": name})
        if reply.get("method"):
            return lambda *args: decode(ask(
                {"op": "call", "ref": self._ref, "name": name, "args": [encode(a) for a in args]})["value"])
        return decode(reply["value"])

    def __setattr__(self, name, value):
        ask({"op": "set", "ref": self._ref, "name": name, "value": encode(value)})


def _strict(*names):
    for name in names:
        if not isinstance(name, str):
            raise RuntimeError("OpenOffice refuses a unicode UNO type name: %r" % name)


class Enum(object):
    def __init__(self, type_name, value):
        _strict(type_name, value)
        self.typeName, self.value = type_name, value


def _uno(name, *args):
    return decode(ask({"op": "uno", "name": name, "args": [encode(a) for a in args]})["value"])


def create_struct(type_name, *args):
    _strict(type_name)
    return _uno("createUnoStruct", type_name, *args)


fake = types.ModuleType(str("uno"))
fake.Enum, fake.createUnoStruct = Enum, create_struct
for _name in ("getComponentContext", "getConstantByName", "systemPathToFileUrl", "fileUrlToSystemPath"):
    setattr(fake, _name, (lambda bound: lambda *args: _uno(bound, *args))(_name))
sys.modules[str("uno")] = fake


def property_value(name=None, value=None):
    struct = create_struct(str("com.sun.star.beans.PropertyValue"))
    if name is not None:
        struct.Name, struct.Value = name, value
    return struct


# Imported by the port only to check that they exist.
for _module, _attribute in (("com.sun.star.awt", "FontDescriptor"), ("com", None), ("com.sun", None),
                            ("com.sun.star", None)):
    module = sys.modules.setdefault(str(_module), types.ModuleType(str(_module)))
    if _attribute:
        setattr(module, _attribute, object)
_beans = sys.modules[str("com.sun.star.beans")] = types.ModuleType(str("com.sun.star.beans"))
_beans.PropertyValue = property_value


class ScriptContext(object):
    def getDocument(self):
        return Proxy(0)

    def getComponentContext(self):
        return _uno("getComponentContext")


def check_dialogs():
    """Build every dialog and take both message paths: success and a refusal."""
    import os
    sys.path.insert(0, os.path.join(sys.path[0], "..", "extension", "Scripts", "python"))
    import toolbar
    toolbar.XSCRIPTCONTEXT = ScriptContext()
    for group in toolbar.GROUPS:
        toolbar.build_dialog(group).dispose()
    toolbar.run_macro(str("CleanupMultipleSpaces"))  # "Done."
    toolbar.run_macro(str("SetSelectedText18pt"))  # "Select text first"
    toolbar.macros.RefPagesCount = lambda: {}["missing"]  # an unexpected error: traceback box
    toolbar.run_macro(str("RefPagesCount"))


def main():
    package_path, macro = sys.argv[1], sys.argv[2]
    sys.path.insert(0, package_path)
    error = None
    try:
        if macro == "--dialogs":
            check_dialogs()
        else:
            from vistatype_lp import macros
            macros.XSCRIPTCONTEXT = ScriptContext()
            getattr(macros, str(macro))()
    except Exception as problem:
        import traceback
        traceback.print_exc()
        error = u"%s: %s" % (type(problem).__name__, unicode(str(problem), "utf-8", "replace")
                             if isinstance(problem.message, str) else unicode(problem))
    ask_done = {"op": "done", "error": error}
    PIPE_OUT.write(json.dumps(ask_done) + "\n")
    PIPE_OUT.flush()


main()
