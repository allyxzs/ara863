.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara863 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara863 demo

grafico:
	./bin/ara863 grafico assets/grafico.svg

serve:
	./bin/ara863 serve

assets:
	python3 tools/make_assets.py

check: test
	TMP=$$(mktemp); ./bin/ara863 grafico $$TMP; diff assets/grafico.svg $$TMP; rm -f $$TMP
	./bin/ara863 demo > /dev/null
	./bin/ara863 logo exemplo/marca.json > /dev/null

clean:
	rm -rf node_modules dist
