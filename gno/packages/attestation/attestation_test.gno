package attestation

import "testing"

func TestAttestationValidity(t *testing.T) {
    a := Attestation{
        ID:           "att-1",
        CredentialID: "cred-1",
        Subject:      "g1subject",
        Attester:     "g1attester",
        AttesterType: "official",
        IssuerID:     "issuer-1",
        IssuedAt:     10,
    }

    if !a.IsValid(20) {
        t.Fatal("expected valid official attestation")
    }

    a.IssuerID = ""
    if a.IsValid(20) {
        t.Fatal("official attestation without issuer ID must be invalid")
    }

    a.AttesterType = "peer"
    if !a.IsValid(20) {
        t.Fatal("expected valid peer attestation without issuer ID")
    }

    a.IssuerID = "issuer-1"
    if a.IsValid(20) {
        t.Fatal("peer attestation must not have an issuer ID")
    }

    a.IssuerID = ""
    a.AttesterType = "unknown"
    if a.IsValid(20) {
        t.Fatal("unknown attestation type must be invalid")
    }

    a.AttesterType = "official"
    a.IssuerID = "issuer-1"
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
