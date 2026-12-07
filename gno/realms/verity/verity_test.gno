package verity

import (
	"testing"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

func TestVerityLifecycle(cur realm, t *testing.T) {
	admin := testutils.TestAddress("verity-admin")
	issuer := testutils.TestAddress("verity-issuer")
	subject := testutils.TestAddress("verity-subject")
	peer := testutils.TestAddress("verity-peer")

	// Initialize Verity as its administrator.
	testing.SetRealm(testing.NewUserRealm(admin))
	Initialize(cross(cur))

	// Create a policy and authorize an official issuer.
	CreatePolicy(cross(cur), "hiring", "Hiring Policy", 1, 1, true)
	RegisterIssuer(cross(cur), "issuer-1", issuer.String())

	// Subject submits a credential.
	testing.SetRealm(testing.NewUserRealm(subject))
	SubmitCredential(
		cross(cur),
		"credential-1",
		"Completed project",
		"Built and delivered a project",
		"",
		"evidence-hash-1",
	)

	// Authorized issuer provides official verification.
	testing.SetRealm(testing.NewUserRealm(issuer))
	SubmitOfficialAttestation(
		cross(cur), "official-1", "credential-1",
		"Work independently verified", 10, 0,
	)

	// Another account provides peer verification.
	testing.SetRealm(testing.NewUserRealm(peer))
	SubmitPeerAttestation(
		cross(cur), "peer-1", "credential-1",
		"Contribution confirmed", 10, 0,
	)

	// The same peer must not attest to the same credential twice.
	if !uassert.PanicsWithMessage(t, cur, "peer has already attested to this credential", func() {
		SubmitPeerAttestation(
			cross(cur),
			"peer-duplicate",
			"credential-1",
			"Second confirmation from the same account",
			11,
			0,
		)
	}) {
		t.Fatal("expected duplicate peer attestation to be rejected")
	}

	// Both attestations should satisfy the policy.
	if !EvaluateTrust(cross(cur), subject.String(), "credential-1", "hiring", 20) {
		t.Fatal("expected credential to satisfy hiring policy")
	}

	// Revoke the peer attestation.
	RevokeAttestation(cross(cur), "peer-1")

	// The policy now requires a peer attestation that no longer counts.
	if EvaluateTrust(cross(cur), subject.String(), "credential-1", "hiring", 20) {
		t.Fatal("revoked peer attestation must not count")
	}
}
