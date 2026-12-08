package consumerdemo

import (
	"gno.land/p/nt/testutils/v0"
	"gno.land/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/verity"
	"testing"
)

func TestIndependentTrustEvaluation(cur realm, t *testing.T) {
	admin := testutils.TestAddress("consumer-admin")
	issuer := testutils.TestAddress("consumer-issuer")
	subject := testutils.TestAddress("consumer-subject")

	// Initialize Verity and configure its hiring policy.
	testing.SetRealm(testing.NewUserRealm(admin))
	verity.Initialize(cross(cur))
	verity.CreatePolicy(cross(cur), "hiring", "Hiring Policy", 1, 0, false)
	verity.RegisterIssuer(cross(cur), "issuer-1", issuer.String())

	// A user submits a credential.
	testing.SetRealm(testing.NewUserRealm(subject))
	verity.SubmitCredential(
		cross(cur),
		"credential-1",
		"Completed project",
		"Project delivered successfully",
		"",
		"evidence-hash-1",
	)

	// An authorized issuer verifies the credential.
	testing.SetRealm(testing.NewUserRealm(issuer))
	verity.SubmitOfficialAttestation(
		cross(cur),
		"official-1",
		"credential-1",
		"Work independently verified",
		10,
		0,
	)

	// The independent consumer selects its own policy.
	testing.SetRealm(testing.NewUserRealm(admin))
	Initialize(cross(cur), "hiring")

	if !CheckApplicant(
		cross(cur),
		subject.String(),
		"credential-1",
		20,
	) {
		t.Fatal("consumer should accept credential satisfying its selected policy")
	}

	if CheckApplicant(
		cross(cur),
		subject.String(),
		"missing-credential",
		20,
	) {
		t.Fatal("consumer must reject an unknown credential")
	}
}
