package verity

import (
	"gno.land/p/nt/testutils/v0"
	"testing"
)

func TestVerityLifecycle(cur realm, t *testing.T) {
	admin := testutils.TestAddress("verity-admin")
	issuer := testutils.TestAddress("verity-issuer")
	subject := testutils.TestAddress("verity-subject")
	peer := testutils.TestAddress("verity-peer")

	testing.SetRealm(testing.NewUserRealm(admin))
	Initialize(cross(cur))

	CreatePolicy(cross(cur), "hiring", "Hiring Policy", 1, 1, true)
	CreatePolicy(cross(cur), "official-only", "Official Only", 1, 0, false)
	RegisterIssuer(cross(cur), "issuer-1", issuer.String())

	testing.SetRealm(testing.NewUserRealm(subject))
	SubmitCredential(
		cross(cur),
		"credential-1",
		"Completed project",
		"Built and delivered a project",
		"",
		"evidence-hash-1",
	)

	testing.SetRealm(testing.NewUserRealm(issuer))
	SubmitOfficialAttestation(
		cross(cur), "official-1", "credential-1",
		"Work independently verified", 10, 0,
	)

	official := GetAttestation("official-1")
	if official.IssuerID != "issuer-1" {
		t.Fatal("official attestation must record its issuer ID")
	}

	testing.SetRealm(testing.NewUserRealm(peer))
	SubmitPeerAttestation(
		cross(cur), "peer-1", "credential-1",
		"Contribution confirmed", 10, 0,
	)

	if !hasPeerAttested("credential-1", peer.String()) {
		t.Fatal("expected peer to be recorded as having attested")
	}

	if hasPeerAttested("credential-1", subject.String()) {
		t.Fatal("subject must not be recorded as a peer attester")
	}

	if !EvaluateTrust(cross(cur), subject.String(), "credential-1", "hiring", 20) {
		t.Fatal("expected credential to satisfy hiring policy")
	}

	if !EvaluateTrust(cross(cur), subject.String(), "credential-1", "official-only", 20) {
		t.Fatal("expected active issuer attestation to satisfy official-only policy")
	}

	RevokeAttestation(cross(cur), "peer-1")

	if EvaluateTrust(cross(cur), subject.String(), "credential-1", "hiring", 20) {
		t.Fatal("revoked peer attestation must not count")
	}

	testing.SetRealm(testing.NewUserRealm(admin))
	RevokeIssuer(cross(cur), "issuer-1")

	if EvaluateTrust(cross(cur), subject.String(), "credential-1", "official-only", 20) {
		t.Fatal("revoked issuer's official attestation must not count")
	}

	official = GetAttestation("official-1")
	if official.Revoked {
		t.Fatal("issuer revocation must not alter the attestation's individual revocation status")
	}
}
