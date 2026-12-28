# ten at once, or one after another with "row": sh ten.sh <workspace> [row]
D=$(dirname "$0"); uptime
if [ "$2" = row ]; then W=wait; else W=:; fi
node $D/one2.ts $1 cl-w1 tx & $W; node $D/one2.ts $1 cl-w2 tx & $W; node $D/one2.ts $1 cl-w3 tx & $W; node $D/one2.ts $1 cl-w4 tx & $W; node $D/one2.ts $1 cl-w5 tx & $W
node $D/one2.ts $1 cl-w6 seen & $W; node $D/one2.ts $1 cl-w1 seen & $W; node $D/one2.ts $1 cl-w2 seen & $W; node $D/one2.ts $1 cl-w3 seen & $W; node $D/one2.ts $1 cl-w4 seen &
wait; uptime
