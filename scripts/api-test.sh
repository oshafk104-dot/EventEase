#!/usr/bin/env bash
# End-to-end API test against the running Spring Boot backend.
# Demonstrates CRUD + business rules. Output is saved to /tmp/api-evidence.txt
set -u
BASE=http://localhost:8080/api
OUT=/tmp/api-evidence.txt
: > "$OUT"
jid() { python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('$1',''))" 2>/dev/null; }

echo "================ DASHBOARD (empty) ================" | tee -a "$OUT"
curl -s $BASE/dashboard/summary | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ CREATE Venue A ================" | tee -a "$OUT"
VA=$(curl -s -X POST $BASE/venues -H 'Content-Type: application/json' \
  -d '{"venueCode":"HALL-A","venueName":"Main Hall A","address":"LNT Campus","city":"Bengaluru","capacity":200,"facilities":"Projector,WiFi"}')
echo "$VA" | tee -a "$OUT"; echo | tee -a "$OUT"
VAID=$(echo "$VA" | jid venueId)

echo "================ CREATE Venue B ================" | tee -a "$OUT"
VB=$(curl -s -X POST $BASE/venues -H 'Content-Type: application/json' \
  -d '{"venueCode":"HALL-B","venueName":"Seminar Hall B","address":"LNT Campus","city":"Bengaluru","capacity":80,"facilities":"Whiteboard"}')
echo "$VB" | tee -a "$OUT"; echo | tee -a "$OUT"
VBID=$(echo "$VB" | jid venueId)

echo "================ CREATE Event (capacity=5) ================" | tee -a "$OUT"
EV=$(curl -s -X POST $BASE/events -H 'Content-Type: application/json' \
  -d '{"eventCode":"CONF-2026","eventName":"LNT Tech Conference 2026","eventType":"Conference","startDate":"2026-12-10","endDate":"2026-12-12","description":"Annual internal tech conf","eventStatus":"PUBLISHED","eventCapacity":5}')
echo "$EV" | tee -a "$OUT"; echo | tee -a "$OUT"
EVID=$(echo "$EV" | jid eventId)

echo "================ CREATE Speaker ================" | tee -a "$OUT"
SP=$(curl -s -X POST $BASE/speakers -H 'Content-Type: application/json' \
  -d '{"speakerName":"Dr. Anita Rao","organisation":"LNT Construction","email":"anita.rao@lnt.example","phone":"+91-90000-10001","expertise":"AI & ML"}')
echo "$SP" | tee -a "$OUT"; echo | tee -a "$OUT"
SPID=$(echo "$SP" | jid speakerId)

echo "================ CREATE Session 1 (valid) ================" | tee -a "$OUT"
S1=$(curl -s -X POST $BASE/sessions -H 'Content-Type: application/json' \
  -d "{\"eventId\":$EVID,\"venueId\":$VAID,\"speakerId\":$SPID,\"sessionTitle\":\"Keynote: Future of Construction\",\"startDateTime\":\"2026-12-10T09:00:00\",\"endDateTime\":\"2026-12-10T10:00:00\",\"sessionCapacity\":50}")
echo "$S1" | tee -a "$OUT"; echo | tee -a "$OUT"
S1ID=$(echo "$S1" | jid sessionId)

echo "================ CREATE Session OVERLAP VENUE (expect 409) ================" | tee -a "$OUT"
curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -X POST $BASE/sessions -H 'Content-Type: application/json' \
  -d "{\"eventId\":$EVID,\"venueId\":$VAID,\"speakerId\":$SPID,\"sessionTitle\":\"Clash Venue\",\"startDateTime\":\"2026-12-10T09:30:00\",\"endDateTime\":\"2026-12-10T10:30:00\",\"sessionCapacity\":30}" | tee -a "$OUT"
cat /tmp/r.json | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ CREATE Session OVERLAP SPEAKER (diff venue, expect 409) ================" | tee -a "$OUT"
curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -X POST $BASE/sessions -H 'Content-Type: application/json' \
  -d "{\"eventId\":$EVID,\"venueId\":$VBID,\"speakerId\":$SPID,\"sessionTitle\":\"Clash Speaker\",\"startDateTime\":\"2026-12-10T09:30:00\",\"endDateTime\":\"2026-12-10T10:30:00\",\"sessionCapacity\":30}" | tee -a "$OUT"
cat /tmp/r.json | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ CREATE Session 2 (valid, venue B) ================" | tee -a "$OUT"
S2=$(curl -s -X POST $BASE/sessions -H 'Content-Type: application/json' \
  -d "{\"eventId\":$EVID,\"venueId\":$VBID,\"speakerId\":$SPID,\"sessionTitle\":\"Workshop: Safety\",\"startDateTime\":\"2026-12-10T10:00:00\",\"endDateTime\":\"2026-12-10T11:00:00\",\"sessionCapacity\":40}")
echo "$S2" | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ REGISTER attendees (capacity=5) ================" | tee -a "$OUT"
for i in 1 2 3 4 5; do
  R=$(curl -s -X POST $BASE/registrations -H 'Content-Type: application/json' \
    -d "{\"eventId\":$EVID,\"attendeeName\":\"Attendee $i\",\"attendeeEmail\":\"att$i@lnt.example\",\"phone\":\"9000000$i\",\"sessionSelection\":\"Keynote\"}")
  echo "reg $i -> $(echo "$R" | jid registrationId)" | tee -a "$OUT"
done
echo "--- active count (expect 5) ---" | tee -a "$OUT"
curl -s $BASE/registrations/event/$EVID/active-count | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ REGISTER 6th (expect 409 capacity) ================" | tee -a "$OUT"
curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -X POST $BASE/registrations -H 'Content-Type: application/json' \
  -d "{\"eventId\":$EVID,\"attendeeName\":\"Attendee 6\",\"attendeeEmail\":\"att6@lnt.example\",\"phone\":\"90000006\"}" | tee -a "$OUT"
cat /tmp/r.json | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ INVALID INPUT (expect 400) ================" | tee -a "$OUT"
curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -X POST $BASE/venues -H 'Content-Type: application/json' \
  -d '{"venueName":"No Code","capacity":0}' | tee -a "$OUT"
cat /tmp/r.json | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ CANCEL one registration (expect active=4) ================" | tee -a "$OUT"
# find first registration id
RID=$(curl -s "$BASE/registrations?eventId=$EVID" | python3 -c "import sys,json;print(json.load(sys.stdin)[0]['registrationId'])")
echo "cancelling registration $RID" | tee -a "$OUT"
curl -s -X PATCH $BASE/registrations/$RID/cancel | python3 -m json.tool | tee -a "$OUT"
echo "--- active count after cancel (expect 4) ---" | tee -a "$OUT"
curl -s $BASE/registrations/event/$EVID/active-count | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ UPDATE Event dates (shrink to 12-11, session on 12-10 -> expect 409) ================" | tee -a "$OUT"
curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -X PUT $BASE/events/$EVID -H 'Content-Type: application/json' \
  -d '{"eventCode":"CONF-2026","eventName":"LNT Tech Conference 2026","eventType":"Conference","startDate":"2026-12-11","endDate":"2026-12-12","description":"x","eventStatus":"PUBLISHED","eventCapacity":5}' | tee -a "$OUT"
cat /tmp/r.json | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ DELETE Venue A (has session -> expect 409) ================" | tee -a "$OUT"
curl -s -o /tmp/r.json -w "HTTP %{http_code}\n" -X DELETE $BASE/venues/$VAID | tee -a "$OUT"
cat /tmp/r.json | tee -a "$OUT"; echo | tee -a "$OUT"

echo "================ DELETE Session 2 (permitted -> 204) ================" | tee -a "$OUT"
S2ID=$(echo "$S2" | jid sessionId)
curl -s -o /dev/null -w "HTTP %{http_code}\n" -X DELETE $BASE/sessions/$S2ID | tee -a "$OUT"

echo "================ FINAL DASHBOARD ================" | tee -a "$OUT"
curl -s $BASE/dashboard/summary | python3 -m json.tool | tee -a "$OUT"; echo | tee -a "$OUT"

echo "ALL TESTS DONE" | tee -a "$OUT"
