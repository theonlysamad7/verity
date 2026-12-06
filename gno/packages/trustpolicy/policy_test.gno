package trustpolicy

import "testing"

func TestPolicyValidation(t *testing.T) {
p := Policy{
ID: "hiring",
Name: "Hiring Policy",
MinOfficial: 1,
MinPeer: 1,
AllowPeer: true,
RequireOfficial: true,
RequireUnexpired: true,
}

if !p.Validate() {
t.Fatal("expected valid policy")
}

p.MinPeer = -1
if p.Validate() {
t.Fatal("negative peer minimum must be rejected")
}

p.MinPeer = 1
p.AllowPeer = false
if p.Validate() {
t.Fatal("peer minimum must be rejected when peer attestations are disabled")
}
}
