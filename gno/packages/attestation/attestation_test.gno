package attestation

import "testing"

func TestAttestationValidity(t *testing.T) {
a := Attestation{
ID: "att-1",
CredentialID: "cred-1",
Subject: "g1subject",
Attester: "g1attester",
AttesterType: "official",
IssuedAt: 10,
}

if !a.IsValid(20) {
t.Fatal("expected valid attestation")
}

a.Revoked = true
if a.IsValid(20) {
t.Fatal("revoked attestation must be invalid")
}

a.Revoked = false
a.ExpiresAt = 15
if a.IsValid(20) {
t.Fatal("expired attestation must be invalid")
}

a.ExpiresAt = 0
a.Subject = a.Attester
if a.IsValid(20) {
t.Fatal("self-attestation must be invalid")
}
}
