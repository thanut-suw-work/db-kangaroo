.PHONY: dev test validate

dev:
	npm run start

test:
	npm test

validate:
	npm run lint
	npm run typecheck
	npm test
