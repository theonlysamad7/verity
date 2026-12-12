package consumerdemo

import "gno.land/r/g1xnay5prp6gxv6fak4suk66xlgk9yr25w93wuwn/verity"

var policyID string
var initialized bool

func Initialize(cur realm, id string) {
	if initialized {
		panic("already initialized")
	}
	if id == "" {
		panic("policy ID required")
	}

	policyID = id
	initialized = true
}

// CheckApplicant evaluates an applicant through Verity's realm.
func CheckApplicant(cur realm, subject string, credentialID string, now int64) bool {
	if !initialized {
		panic("consumer not initialized")
	}

	return verity.EvaluateTrust(
		cross(cur),
		subject,
		credentialID,
		policyID,
		now,
	)
}

func Render(path string) string {
	return "Verity Consumer Demo: independent trust-policy evaluation"
}
