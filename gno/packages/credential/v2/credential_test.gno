package credential

import "testing"

func TestCredentialValidation(t *testing.T) {
c := Credential{
ID: "credential-1",
IssuerID: "issuer-1",
Subject: "g1subject",
Title: "Completed project",
}

if err := c.Validate(); err != nil {
t.Fatalf("expected valid credential, got %v", err)
}

c.IssuerID = ""
if err := c.Validate(); err == nil {
t.Fatal("expected empty issuer ID to be rejected")
}

c.IssuerID = "issuer-1"
c.ID = ""
if err := c.Validate(); err == nil {
t.Fatal("expected empty ID to be rejected")
}
}
