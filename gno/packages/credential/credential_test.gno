package credential

import "testing"

func TestCredentialValidation(t *testing.T) {
c := Credential{
ID: "credential-1",
Subject: "g1subject",
Title: "Completed project",
}

if err := c.Validate(); err != nil {
t.Fatalf("expected valid credential, got %v", err)
}

c.ID = ""
if err := c.Validate(); err == nil {
t.Fatal("expected empty ID to be rejected")
}
}
