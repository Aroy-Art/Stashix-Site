HUGO ?= hugo
THEME_DIR ?= ../oink
BIND ?= 127.0.0.1
PORT ?= 1313

.PHONY: dev serve build build-versions
dev:
	GOWORK=off HUGO_MODULE_WORKSPACE=off HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> $(abspath $(THEME_DIR))' $(HUGO) server --renderToMemory --bind $(BIND) --port $(PORT)

serve:
	env -u HUGO_MODULE_REPLACEMENTS GOWORK=off HUGO_MODULE_WORKSPACE=off $(HUGO) server --bind $(BIND) --port $(PORT)

build: node_modules
	env -u HUGO_MODULE_REPLACEMENTS GOWORK=off HUGO_MODULE_WORKSPACE=off $(HUGO) --cleanDestinationDir --gc --minify --environment production --printPathWarnings
	node scripts/purge-css.mjs public

# The whole site as deployed: latest at the root, each v* tag under /<tag>/.
build-versions: node_modules
	scripts/build-versions.sh public

node_modules: package.json package-lock.json
	npm ci
	@touch node_modules
