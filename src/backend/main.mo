import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  // Include generic storage logic
  include MixinStorage();

  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type CatalogEntry = {
    id : Text;
    blob : Storage.ExternalBlob;
    name : Text;
    // other metadata
  };

  let catalog = Map.empty<Text, CatalogEntry>();

  public shared ({ caller }) func addEntry(id : Text, blob : Storage.ExternalBlob, name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let entry : CatalogEntry = {
      id;
      blob;
      name;
    };
    catalog.add(id, entry);
  };

  public query ({ caller }) func getEntry(id : Text) : async CatalogEntry {
    switch (catalog.get(id)) {
      case (null) { Runtime.trap("Entry does not exist") };
      case (?entry) { entry };
    };
  };

  public query ({ caller }) func getAllEntries() : async [CatalogEntry] {
    catalog.values().toArray();
  };
};
