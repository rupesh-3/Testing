import requests
import sys
import json
from datetime import datetime

class RememryAPITester:
    def __init__(self, base_url="https://retro-memories-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.owner_id = None
        self.slam_id = None
        self.link_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"   Response: {response.text}")
                except:
                    pass
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test("Root API", "GET", "", 200)
        return success

    def test_create_owner_profile(self):
        """Test creating owner profile"""
        success, response = self.run_test(
            "Create Owner Profile",
            "POST",
            "owner/profile",
            200,
            data={
                "name": "Test Owner",
                "bio": "This is a test bio for the slam book owner"
            }
        )
        if success and 'id' in response:
            self.owner_id = response['id']
            print(f"   Owner ID: {self.owner_id}")
        return success

    def test_get_owner_profile(self):
        """Test getting owner profile"""
        success, response = self.run_test(
            "Get Owner Profile",
            "GET",
            "owner/profile",
            200
        )
        if success and 'id' in response:
            self.owner_id = response['id']
        return success

    def test_create_slam_entry(self):
        """Test creating a slam entry"""
        if not self.owner_id:
            print("❌ Cannot test slam creation - no owner ID")
            return False

        success, response = self.run_test(
            "Create Slam Entry",
            "POST",
            "slams",
            200,
            data={
                "owner_id": self.owner_id,
                "friend_name": "Test Friend",
                "favorite_memory": "We had an amazing time at the beach last summer",
                "funniest_moment": "When you slipped on the banana peel and laughed it off",
                "describing_word": "Amazing",
                "song": "Best Day Ever by SpongeBob",
                "message_to_future": "Keep being awesome and never change!",
                "signature": "Your best friend ❤️",
                "theme": "notebook"
            }
        )
        if success and 'id' in response:
            self.slam_id = response['id']
            print(f"   Slam ID: {self.slam_id}")
        return success

    def test_get_slam_entries(self):
        """Test getting slam entries"""
        if not self.owner_id:
            print("❌ Cannot test get slams - no owner ID")
            return False

        success, response = self.run_test(
            "Get Slam Entries",
            "GET",
            "slams",
            200,
            params={"owner_id": self.owner_id}
        )
        return success

    def test_get_slam_entry(self):
        """Test getting individual slam entry"""
        if not self.slam_id:
            print("❌ Cannot test get slam - no slam ID")
            return False

        success, response = self.run_test(
            "Get Individual Slam",
            "GET",
            f"slams/{self.slam_id}",
            200
        )
        return success

    def test_create_shareable_link(self):
        """Test creating shareable link"""
        if not self.owner_id:
            print("❌ Cannot test shareable link - no owner ID")
            return False

        success, response = self.run_test(
            "Create Shareable Link",
            "POST",
            "shareable-links",
            200,
            data={
                "owner_id": self.owner_id,
                "personal_note": "Please fill out my slam book! It would mean the world to me ❤️"
            }
        )
        if success and 'id' in response:
            self.link_id = response['id']
            print(f"   Link ID: {self.link_id}")
        return success

    def test_get_shareable_link(self):
        """Test getting shareable link"""
        if not self.link_id:
            print("❌ Cannot test get link - no link ID")
            return False

        success, response = self.run_test(
            "Get Shareable Link",
            "GET",
            f"shareable-links/{self.link_id}",
            200
        )
        return success

    def test_ai_polish_message(self):
        """Test AI message polishing"""
        success, response = self.run_test(
            "AI Polish Message",
            "POST",
            "ai/polish-message",
            200,
            data={
                "message": "You are cool"
            }
        )
        if success:
            print(f"   Original: You are cool")
            print(f"   Polished: {response.get('polished', 'N/A')}")
        return success

    def test_nostalgia_mode(self):
        """Test nostalgia mode AI analysis"""
        if not self.owner_id:
            print("❌ Cannot test nostalgia mode - no owner ID")
            return False

        success, response = self.run_test(
            "Nostalgia Mode",
            "GET",
            "ai/nostalgia-mode",
            200,
            params={"owner_id": self.owner_id}
        )
        if success:
            print(f"   Story: {response.get('nostalgia_story', 'N/A')[:100]}...")
        return success

    def test_create_feedback(self):
        """Test creating feedback"""
        if not self.slam_id:
            print("❌ Cannot test feedback - no slam ID")
            return False

        success, response = self.run_test(
            "Create Feedback",
            "POST",
            "feedback",
            200,
            data={
                "slam_entry_id": self.slam_id,
                "rating": "happy",
                "comment": "This was a great experience!"
            }
        )
        return success

def main():
    print("🚀 Starting Rememry API Tests")
    print("=" * 50)
    
    tester = RememryAPITester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Create Owner Profile", tester.test_create_owner_profile),
        ("Get Owner Profile", tester.test_get_owner_profile),
        ("Create Slam Entry", tester.test_create_slam_entry),
        ("Get Slam Entries", tester.test_get_slam_entries),
        ("Get Individual Slam", tester.test_get_slam_entry),
        ("Create Shareable Link", tester.test_create_shareable_link),
        ("Get Shareable Link", tester.test_get_shareable_link),
        ("AI Polish Message", tester.test_ai_polish_message),
        ("Nostalgia Mode", tester.test_nostalgia_mode),
        ("Create Feedback", tester.test_create_feedback),
    ]
    
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {e}")
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Backend API Test Results:")
    print(f"   Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"   Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend tests passed!")
        return 0
    else:
        print("⚠️  Some backend tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())