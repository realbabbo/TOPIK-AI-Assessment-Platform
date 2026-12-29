.PHONY: verify clean
verify: verify-topik
	@./verify-topik
verify-topik: src/topik.c
	$(CC) -std=c11 -O2 -Wall -Wextra -pedantic src/topik.c -lm -o $@
clean:
	rm -f verify-topik
